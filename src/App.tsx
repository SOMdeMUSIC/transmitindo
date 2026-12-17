import { useEffect, useRef, useState } from "react";
import { Play, Square, Smartphone } from "lucide-react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { open } from "@tauri-apps/plugin-dialog";
import Sidebar from "./components/Sidebar";
import ControlPanel from "./components/ControlPanel";
import LogPanel from "./components/LogPanel";
import Header from "./components/Header";
import SessionBehavior from "./components/SessionBehavior";
import ShortcutsPanel from "./components/ShortcutsPanel";
import Footer from "./components/Footer";
import ErrorBoundary from "./components/ErrorBoundary";
import OnboardingModal from "./components/OnboardingModal";
import ThemedModal from "./components/ThemedModal";
import { useScrcpy } from "./hooks/useScrcpy";
import { getVersion } from '@tauri-apps/api/app';
import { useI18n } from "./i18n";

function App() {
  const { t } = useI18n();
  const {
    devices,
    deviceModels,
    deviceFriendlyNames,
    logs,
    activeDevice,
    setActiveDevice,
    refreshDevices,
    refreshDevicesUntilSettled,
    runScrcpy,
    stopScrcpy,
    downloadScrcpy,
    checkScrcpy,
    scrcpyStatus,
    setLogs,
    isDownloading,
    downloadProgress,
    pairDevice,
    connectDevice,
    listScrcpyOptions,
    runTerminalCommand,
    runningDevices,
    isRefreshing,
    sessionRunning,
    clearLogs,
    detectedCameras,
    renderDriverSupport,
    mdnsDevices,
    config,
    setConfig,
    theme,
    setTheme,
    colorMode,
    setColorMode,
    pushFile,
    installApk,
    historyDevices,
    clearHistory,
    isOnboardingOpen,
    setIsOnboardingOpen,
    completeOnboarding
  } = useScrcpy();

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    kind: 'warning' | 'error' | 'info' | 'success';
    actionLabel?: string;
    onAction?: () => void;
    showCancel?: boolean;
    cancelLabel?: string;
    onCancel?: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    kind: 'info'
  });

  const [appVersion, setAppVersion] = useState("1.0.10");
  const [abaAparelhos, setAbaAparelhos] = useState<'usb' | 'wireless'>('usb');
  const [abaConsole, setAbaConsole] = useState<'console' | 'relatorio'>('console');
  const atalhosRef = useRef<HTMLDivElement>(null);
  const aparelhosRef = useRef<HTMLDivElement>(null);
  const [lastCheckedPath, setLastCheckedPath] = useState<string | undefined>(undefined);
  const [hasCheckedUpdate, setHasCheckedUpdate] = useState(false);

  const showAlert = (
    title: string,
    message: string,
    kind: 'warning' | 'error' | 'info' | 'success' = 'info',
    actionLabel = 'OK',
    onAction?: () => void,
    showCancel = false,
    cancelLabel = 'Cancelar',
    onCancel?: () => void
  ) => {
    setAlertState({
      isOpen: true,
      title,
      message,
      kind,
      actionLabel,
      onAction,
      showCancel,
      cancelLabel,
      onCancel
    });
  };

  useEffect(() => {
    // Initial setup: fetch version and close splashscreen
    const initApp = async () => {
      try {
        const v = await getVersion();
        setAppVersion(v);

        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('close_splashscreen');
      } catch (e) {
        console.error("Initialization failed:", e);
      }
    };

    const timer = setTimeout(initApp, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Initial check (once on mount) - Silent to avoid log clatter. adb's own
    // reconnect of an already-paired device can lag a beat behind the app
    // opening, so keep checking briefly instead of a single refresh that
    // might land before adb has caught up.
    checkScrcpy(config.scrcpyPath);
    refreshDevicesUntilSettled(config.scrcpyPath);
  }, []);

  useEffect(() => {
    if (scrcpyStatus.found && (!hasCheckedUpdate || config.scrcpyPath !== lastCheckedPath) && !isDownloading) {
      setHasCheckedUpdate(true);
      setLastCheckedPath(config.scrcpyPath);
      
      const runCheck = async () => {
        try {
          const { invoke } = await import('@tauri-apps/api/core');
          // Programa primeiro, motor depois: aviso so "Nova versao disponivel".
          const progRes: any = await invoke('check_program_update');
          if (progRes && progRes.update_available) {
            showAlert(
              t('alerts.updateAvailableTitle'),
              t('alerts.updateAvailableMessage', { latest: progRes.latest_version || '' }),
              'info',
              t('alerts.updateBtn'),
              async () => { await invoke('baixar_e_instalar_atualizacao', { arquivo: progRes.arquivo }); },
              true,
              t('alerts.cancelBtn')
            );
            return;
          }
          const updateRes: any = await invoke('check_scrcpy_update', { customPath: config.scrcpyPath });
          if (updateRes && updateRes.update_available) {
            showAlert(
              t('alerts.updateAvailableTitle'),
              t('alerts.updateAvailableMessage', {
                local: updateRes.local_version || 'unknown',
                latest: updateRes.latest_version || ''
              }),
              'info',
              t('alerts.updateBtn'),
              async () => {
                if (config.scrcpyPath) {
                  setConfig(prev => ({ ...prev, scrcpyPath: undefined }));
                }
                await downloadScrcpy();
              },
              true,
              t('alerts.cancelBtn')
            );
          }
        } catch (e) {
          console.error("Failed to check for scrcpy updates:", e);
        }
      };
      runCheck();
    } else if (!scrcpyStatus.found) {
      setHasCheckedUpdate(false);
    }
  }, [scrcpyStatus.found, config.scrcpyPath, isDownloading, hasCheckedUpdate, lastCheckedPath, t]);

  useEffect(() => {
    // Global Drag and Drop Listener (re-bind only if activeDevice changes)
    const unlisten = getCurrentWindow().listen<{ paths: string[] }>("tauri://drag-drop", (event) => {
      if (!activeDevice) {
        setLogs(prev => [...prev.slice(-100), t('logs.noDeviceForDragDrop')]);
        return;
      }

      const paths = event.payload.paths;
      if (paths && paths.length > 0) {
        paths.forEach(path => handleFileOperation(path));
      }
    });

    return () => {
      unlisten.then(f => f());
    };
  }, [activeDevice]);

  useEffect(() => {
    // Keep the Rust side's notion of "the selected device" in sync, so the
    // Ctrl+Alt+Shift+C global shortcut (a real OS-level hotkey registered in
    // shortcuts.rs, not a webview keydown listener) knows which mirror window
    // to recentre even when no app window has keyboard focus.
    const device = activeDevice && runningDevices.includes(activeDevice) ? activeDevice : null;
    (async () => {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('set_active_device', { device });
    })();
  }, [activeDevice, runningDevices]);

  useEffect(() => {
    if (activeDevice) {
      setConfig(prev => ({ ...prev, device: activeDevice }));
    }
  }, [activeDevice]);

  const irParaAtalhos = () => atalhosRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const irParaAparelhos = (aba: 'usb' | 'wireless') => {
    setAbaAparelhos(aba);
    aparelhosRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const alternarConfig = (campo: 'record' | 'fullscreen') =>
    setConfig(prev => ({ ...prev, [campo]: !prev[campo] }));
  const escolherPastaGravacao = async () => {
    try {
      const selected = await open({ directory: true, multiple: false, title: t('pro.recordingFolder') });
      if (selected && typeof selected === 'string') {
        setConfig(prev => ({ ...prev, recordPath: selected }));
        localStorage.setItem('scrcpy_record_path', selected);
      }
    } catch (e) { console.error(e); }
  };
  const salvarRelatorio = async () => {
    const storageData: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) storageData[key] = localStorage.getItem(key) || "";
    }
    const fileName = `transmitindo-relatorio-${Date.now()}.json`;
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('save_report', {
        content: JSON.stringify({ timestamp: new Date().toISOString(), localStorage: storageData, logs }, null, 2),
        name: fileName
      });
      setLogs(prev => [...prev.slice(-100), t('logPanel.diagnosticReportSaved', { fileName })]);
    } catch (e) { console.error(e); }
  };
  const mostrarSobre = () => showAlert(
    `TRANSMITINDO V${appVersion}`,
    `${t('pro.aboutText', { version: appVersion })}\n\nCriado por: André Lima - Salvador - BA - Brasil`,
    'info'
  );
  const sairDoPrograma = async () => { await getCurrentWindow().close(); };

  const handleStart = async () => {
    if (!activeDevice) {
      showAlert(t('alerts.noDeviceSelectedTitle'), t('alerts.noDeviceSelectedMessage'), "warning");
      return;
    }
    await runScrcpy(config);
  };

  const handleStop = async () => {
    if (!activeDevice) return;
    await stopScrcpy(activeDevice);
  };

  const handleRefresh = () => {
    refreshDevices();
  };

  const handleKillAdb = async () => {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('kill_adb', { customPath: config.scrcpyPath });
      refreshDevices(config.scrcpyPath);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileOperation = async (path: string) => {
    if (!activeDevice) return;

    const isApk = path.toLowerCase().endsWith('.apk');
    if (isApk) {
      await installApk(activeDevice, path);
    } else {
      await pushFile(activeDevice, path);
    }
  };

  const handleFileBrowse = async () => {
    if (!activeDevice) return;
    try {
      const selected = await open({
        multiple: true,
        filters: [
          {
            name: 'Todos os arquivos',
            extensions: ['*']
          },
          {
            name: 'Android App (APK)',
            extensions: ['apk']
          }
        ]
      });

      if (selected) {
        if (Array.isArray(selected)) {
          selected.forEach(path => handleFileOperation(path));
        } else {
          handleFileOperation(selected);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSetPath = async () => {
    try {
      let startPath = config.scrcpyPath;
      if (!startPath) {
        const { invoke } = await import('@tauri-apps/api/core');
        startPath = await invoke<string>('get_scrcpy_bin_dir').catch(() => '');
      }
      const selected = await open({
        directory: true,
        multiple: false,
        defaultPath: startPath || undefined
      });
      if (selected && typeof selected === 'string') {
        setConfig(prev => ({ ...prev, scrcpyPath: selected }));
        setLogs(prev => [...prev.slice(-100), t('logs.customScrcpyPathSet', { path: selected })]);
        // Trigger a check with the new path
        setTimeout(() => checkScrcpy(selected), 100);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetPath = async () => {
    setConfig(prev => ({ ...prev, scrcpyPath: undefined }));
    setLogs(prev => [...prev.slice(-100), t('logs.customScrcpyPathCleared')]);
    // Trigger a check with no custom path
    setTimeout(() => checkScrcpy(undefined), 100);
  };

  const progresso = isDownloading ? Math.max(0, Math.min(100, downloadProgress)) : sessionRunning ? 100 : 0;
  const estadoBarra = isDownloading
    ? t('sections.downloadingEngine', { progress: Math.round(progresso) })
    : sessionRunning
      ? `${t('sections.streamingNow')}${activeDevice ? ` · ${deviceFriendlyNames[activeDevice] || deviceModels[activeDevice] || activeDevice}` : ''}`
      : activeDevice
        ? t('sections.deviceReady', { device: deviceFriendlyNames[activeDevice] || deviceModels[activeDevice] || activeDevice })
        : t('sections.noDevice');

  const nomeAparelho = activeDevice
    ? (deviceFriendlyNames[activeDevice] || deviceModels[activeDevice] || activeDevice)
    : undefined;

  return (
    <ErrorBoundary>
      <div className="tx-shell" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-base)' }}>
        <Header
          onThemeChange={setTheme}
          currentTheme={theme}
          colorMode={colorMode}
          onColorModeChange={setColorMode}
          binaryStatus={scrcpyStatus}
          onDownload={downloadScrcpy}
          onSetPath={handleSetPath}
          onResetPath={handleResetPath}
          isDownloading={isDownloading}
          downloadProgress={downloadProgress}
          version={appVersion}
          deviceLabel={nomeAparelho}
          sessionMode={config.sessionMode}
          onSessionMode={(mode) => setConfig(prev => ({ ...prev, sessionMode: mode }))}
          isRunning={sessionRunning}
          onStart={handleStart}
          onStop={handleStop}
          onRefreshDevices={handleRefresh}
          onUsb={() => irParaAparelhos('usb')}
          onWireless={() => irParaAparelhos('wireless')}
          onPair={() => irParaAparelhos('wireless')}
          onRestartConnection={handleKillAdb}
          onSendFiles={handleFileBrowse}
          onRecordingFolder={escolherPastaGravacao}
          recordOn={!!config.record}
          onToggleRecord={() => alternarConfig('record')}
          fullscreenOn={!!config.fullscreen}
          onToggleFullscreen={() => alternarConfig('fullscreen')}
          onShortcuts={irParaAtalhos}
          onClearConsole={clearLogs}
          onSaveReport={salvarRelatorio}
          onAbout={mostrarSobre}
          onExit={sairDoPrograma}
        />

        <main className="tx-main">
          <div className="tx-grid">
            {/* Aparelhos / Pareamento */}
            <section className="tx-painel" aria-label={t('sections.devices')} ref={aparelhosRef}>
              <div className="tx-abas" role="tablist">
                <button
                  role="tab"
                  aria-selected={abaAparelhos === 'usb'}
                  className={`tx-aba ${abaAparelhos === 'usb' ? 'tx-aba-ativa' : ''}`}
                  onClick={() => setAbaAparelhos('usb')}
                >
                  {t('pro.tabDevices')}
                </button>
                <button
                  role="tab"
                  aria-selected={abaAparelhos === 'wireless'}
                  className={`tx-aba ${abaAparelhos === 'wireless' ? 'tx-aba-ativa' : ''}`}
                  onClick={() => setAbaAparelhos('wireless')}
                >
                  {t('pro.tabPairing')}
                </button>
              </div>
              <div className="tx-painel-corpo">
                <Sidebar
                  devices={devices}
                  deviceModels={deviceModels}
                  deviceFriendlyNames={deviceFriendlyNames}
                  runningDevices={runningDevices}
                  onRefresh={handleRefresh}
                  onKillAdb={handleKillAdb}
                  selectedDevice={activeDevice}
                  onSelectDevice={setActiveDevice}
                  onPair={pairDevice}
                  onConnect={connectDevice}
                  isRefreshing={isRefreshing}
                  onFilePush={handleFileBrowse}
                  historyDevices={historyDevices}
                  clearHistory={clearHistory}
                  mdnsDevices={mdnsDevices}
                  abaAtiva={abaAparelhos}
                  onAbaChange={setAbaAparelhos}
                />
              </div>
            </section>

            {/* Transmissão / Câmera / Área de trabalho */}
            <section className="tx-painel tx-painel-centro" aria-label={t('sections.streaming')}>
              <div className="tx-abas" role="tablist">
                {([
                  { id: 'mirror', rotulo: t('pro.tabStreaming') },
                  { id: 'camera', rotulo: t('pro.tabCamera') },
                  { id: 'desktop', rotulo: t('pro.tabDesktop') }
                ] as const).map((aba) => (
                  <button
                    key={aba.id}
                    role="tab"
                    aria-selected={config.sessionMode === aba.id}
                    className={`tx-aba ${config.sessionMode === aba.id ? 'tx-aba-ativa' : ''}`}
                    onClick={() => setConfig(prev => ({ ...prev, sessionMode: aba.id }))}
                  >
                    {aba.rotulo}
                  </button>
                ))}
              </div>
              <div className="tx-painel-corpo">
                <div className="tx-monitor" aria-live="polite">
                  <div className="tx-monitor-moldura">
                    <Smartphone size={30} strokeWidth={1.25} className="tx-monitor-icone" />
                    {sessionRunning ? (
                      <>
                        <span className="tx-monitor-ao-vivo">● {t('pro.monitorLive')}</span>
                        <strong>{nomeAparelho}</strong>
                        <small>{t('pro.monitorLiveHint')}</small>
                      </>
                    ) : activeDevice ? (
                      <>
                        <strong>{t('pro.monitorReady')}: {nomeAparelho}</strong>
                        <small>{t('pro.monitorReadyHint')}</small>
                        <button className="tx-btn tx-btn-transmitir tx-btn-monitor" onClick={handleStart}>
                          <Play size={14} fill="currentColor" /> {t('controlPanel.startMission').toUpperCase()}
                        </button>
                      </>
                    ) : (
                      <>
                        <strong>{t('pro.monitorWaiting')}</strong>
                        <small>{t('pro.monitorWaitingHint')}</small>
                        <button className="tx-btn tx-btn-destaque tx-btn-monitor" onClick={() => { handleRefresh(); irParaAparelhos('usb'); }}>
                          {t('pro.connectDevice')}
                        </button>
                      </>
                    )}
                  </div>
                  <div className="tx-monitor-rodape">
                    <span>{t('pro.preview')}</span>
                    <span>{config.res && config.res !== '0' ? `${config.res}p` : t('controlPanel.resolutionOriginal')} · {config.fps ? `${config.fps} fps` : 'fps auto'} · {config.bitrate || 8} Mbps</span>
                  </div>
                </div>
                <ControlPanel
                  config={config}
                  setConfig={setConfig}
                  onStart={handleStart}
                  onStop={handleStop}
                  isRunning={sessionRunning}
                  detectedCameras={detectedCameras}
                  renderDriverSupport={renderDriverSupport}
                  hideStartButton
                  onListOptions={(arg) => {
                    if (activeDevice) {
                      listScrcpyOptions(activeDevice, arg);
                    }
                  }}
                />
              </div>
            </section>

            {/* Sessão e Gravação / Atalhos */}
            <section className="tx-painel" aria-label={t('sections.session')}>
              <div className="tx-abas" role="tablist">
                <button role="tab" aria-selected className="tx-aba tx-aba-ativa">
                  {t('pro.tabSession')}
                </button>
                <button role="tab" aria-selected={false} className="tx-aba" onClick={irParaAtalhos}>
                  {t('pro.tabShortcuts')}
                </button>
              </div>
              <div className="tx-painel-corpo">
                <SessionBehavior config={config} setConfig={setConfig} />
                <div ref={atalhosRef}>
                  <ShortcutsPanel />
                </div>
              </div>
            </section>
          </div>

          {/* Estado + TRANSMITIR AGORA */}
          <div className="tx-barra-estado" role="status" aria-live="polite">
            <span className={`tx-dot ${sessionRunning ? 'tx-dot-live' : scrcpyStatus.found ? 'tx-dot-ok' : 'tx-dot-warn'}`} />
            <span className="tx-status-text">{estadoBarra}</span>
            <div className="tx-progress" aria-label="Progresso">
              <div className={`tx-progress-fill ${isDownloading || sessionRunning ? 'tx-progress-ativo' : ''}`} style={{ width: `${progresso}%` }} />
            </div>
            <span className="tx-status-pct">{isDownloading ? `${Math.round(progresso)}%` : sessionRunning ? t('sections.live') : `V${appVersion}`}</span>
            {!sessionRunning ? (
              <button className="tx-btn tx-btn-transmitir" onClick={handleStart}>
                <Play size={15} fill="currentColor" />
                {(config.sessionMode === 'mirror'
                  ? ((config.hidKeyboard || config.hidMouse) && config.otgPure ? t('controlPanel.initializeOtg') : t('controlPanel.startMission'))
                  : config.sessionMode === 'camera' ? t('controlPanel.engageCamera') : t('controlPanel.ejectToDesktop')).toUpperCase()}
              </button>
            ) : (
              <button className="tx-btn tx-btn-parar" onClick={handleStop}>
                <Square size={14} fill="currentColor" /> {t('controlPanel.stopSession').toUpperCase()}
              </button>
            )}
          </div>

          {/* Console / Relatório */}
          <section className="tx-painel tx-painel-console" aria-label={t('sections.console')}>
            <div className="tx-abas" role="tablist">
              <button
                role="tab"
                aria-selected={abaConsole === 'console'}
                className={`tx-aba ${abaConsole === 'console' ? 'tx-aba-ativa' : ''}`}
                onClick={() => setAbaConsole('console')}
              >
                {t('pro.tabConsole')}
              </button>
              <button
                role="tab"
                aria-selected={abaConsole === 'relatorio'}
                className={`tx-aba ${abaConsole === 'relatorio' ? 'tx-aba-ativa' : ''}`}
                onClick={() => setAbaConsole('relatorio')}
              >
                {t('pro.tabReport')}
              </button>
            </div>
            {abaConsole === 'console' ? (
              <LogPanel
                logs={logs}
                onClear={clearLogs}
                onAddLog={(msg) => setLogs((prev: string[]) => [...prev.slice(-100), msg])}
                onRunCommand={runTerminalCommand}
              />
            ) : (
              <div className="tx-relatorio">
                <p>{t('pro.reportHint')}</p>
                <button className="tx-btn tx-btn-destaque" onClick={salvarRelatorio}>
                  {t('pro.saveReport')}
                </button>
              </div>
            )}
          </section>

          <Footer version={appVersion} />
        </main>

        <OnboardingModal
          isOpen={isOnboardingOpen}
          onClose={() => setIsOnboardingOpen(false)}
          binaryStatus={scrcpyStatus}
          onDownload={downloadScrcpy}
          isDownloading={isDownloading}
          downloadProgress={downloadProgress}
          onComplete={completeOnboarding}
        />

        <ThemedModal
          isOpen={alertState.isOpen}
          onClose={() => setAlertState(prev => ({ ...prev, isOpen: false }))}
          title={alertState.title}
          message={alertState.message}
          kind={alertState.kind}
          actionLabel={alertState.actionLabel}
          onAction={alertState.onAction}
          showCancel={alertState.showCancel}
          cancelLabel={alertState.cancelLabel}
          onCancel={alertState.onCancel}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
