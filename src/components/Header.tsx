import { useEffect, useRef, useState } from 'react';
import { Download, FolderOpen, RefreshCcw, HelpCircle, X, ChevronDown, Sun, Moon, Monitor, Check } from 'lucide-react';
import { SUPPORTED_LOCALES, useI18n, type Locale } from '../i18n';

interface HeaderProps {
    onThemeChange: (theme: string) => void;
    currentTheme: string;
    colorMode: 'light' | 'dark' | 'system';
    onColorModeChange: (mode: 'light' | 'dark' | 'system') => void;
    binaryStatus: { found: boolean, message: string };
    onDownload: () => void;
    onSetPath: () => void;
    onResetPath: () => void;
    isDownloading: boolean;
    downloadProgress: number;
    version: string;
    deviceLabel?: string;
    sessionMode: string;
    onSessionMode: (mode: string) => void;
    isRunning: boolean;
    onStart: () => void;
    onStop: () => void;
    onRefreshDevices: () => void;
    onUsb: () => void;
    onWireless: () => void;
    onPair: () => void;
    onRestartConnection: () => void;
    onSendFiles: () => void;
    onRecordingFolder: () => void;
    recordOn: boolean;
    onToggleRecord: () => void;
    fullscreenOn: boolean;
    onToggleFullscreen: () => void;
    onShortcuts: () => void;
    onClearConsole: () => void;
    onSaveReport: () => void;
    onAbout: () => void;
    onExit: () => void;
}

const TEMAS = [
    { id: 'vidro-preto', color: '#d4af37' },
    { id: 'ultraviolet', color: '#8b5cf6' },
    { id: 'astro', color: '#3b82f6' },
    { id: 'carbon', color: '#ffffff' },
    { id: 'emerald', color: '#10b981' },
    { id: 'bloodmoon', color: '#ef4444' },
    { id: 'dourado', color: '#f59e0b' },
    { id: 'oceano', color: '#06b6d4' },
    { id: 'grafite', color: '#2f7fd0' }
];

type ItemMenu = { rotulo: string; acao: () => void; marcado?: boolean; separadorAntes?: boolean };

export default function Header(props: HeaderProps) {
    const {
        onThemeChange, currentTheme, colorMode, onColorModeChange, binaryStatus,
        onDownload, onSetPath, onResetPath, isDownloading, downloadProgress, version,
        deviceLabel, sessionMode, onSessionMode, isRunning, onStart, onStop,
        onRefreshDevices, onUsb, onWireless, onPair, onRestartConnection, onSendFiles,
        onRecordingFolder, recordOn, onToggleRecord, fullscreenOn, onToggleFullscreen,
        onShortcuts, onClearConsole, onSaveReport, onAbout, onExit
    } = props;
    const { t, locale, setLocale, translations } = useI18n();
    const [showHelp, setShowHelp] = useState(false);
    const [menuAberto, setMenuAberto] = useState<string | null>(null);
    const barraRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!menuAberto) return;
        const onClick = (event: MouseEvent) => {
            if (barraRef.current && !barraRef.current.contains(event.target as Node)) {
                setMenuAberto(null);
            }
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setMenuAberto(null);
        };
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [menuAberto]);

    const menus: { id: string; rotulo: string; itens: ItemMenu[] }[] = [
        {
            id: 'arquivo', rotulo: t('pro.menuFile'), itens: [
                { rotulo: t('pro.sendFiles'), acao: onSendFiles },
                { rotulo: t('pro.recordingFolder'), acao: onRecordingFolder },
                { rotulo: t('pro.exit'), acao: onExit, separadorAntes: true }
            ]
        },
        {
            id: 'aparelhos', rotulo: t('pro.menuDevices'), itens: [
                { rotulo: t('pro.refreshDevices'), acao: onRefreshDevices },
                { rotulo: t('pro.usb'), acao: onUsb, separadorAntes: true },
                { rotulo: t('pro.wireless'), acao: onWireless },
                { rotulo: t('pro.pair'), acao: onPair },
                { rotulo: t('pro.restartConnection'), acao: onRestartConnection, separadorAntes: true }
            ]
        },
        {
            id: 'transmissao', rotulo: t('pro.menuStreaming'), itens: [
                { rotulo: isRunning ? t('pro.stop') : t('pro.start'), acao: isRunning ? onStop : onStart },
                { rotulo: t('pro.screen'), acao: () => onSessionMode('mirror'), marcado: sessionMode === 'mirror', separadorAntes: true },
                { rotulo: t('pro.camera'), acao: () => onSessionMode('camera'), marcado: sessionMode === 'camera' },
                { rotulo: t('pro.desktop'), acao: () => onSessionMode('desktop'), marcado: sessionMode === 'desktop' }
            ]
        },
        {
            id: 'sessao', rotulo: t('pro.menuSession'), itens: [
                { rotulo: t('pro.record'), acao: onToggleRecord, marcado: recordOn },
                { rotulo: t('pro.fullScreen'), acao: onToggleFullscreen, marcado: fullscreenOn },
                { rotulo: t('pro.recordingFolder'), acao: onRecordingFolder, separadorAntes: true }
            ]
        },
        {
            id: 'ferramentas', rotulo: t('pro.menuTools'), itens: [
                { rotulo: t('pro.sendFiles'), acao: onSendFiles },
                { rotulo: t('pro.report'), acao: onSaveReport, separadorAntes: true },
                { rotulo: t('pro.clearConsole'), acao: onClearConsole }
            ]
        },
        { id: 'opcoes', rotulo: t('pro.menuOptions'), itens: [] },
        {
            id: 'ajuda', rotulo: t('pro.menuHelp'), itens: [
                { rotulo: t('pro.setupGuide'), acao: () => setShowHelp(true) },
                { rotulo: t('pro.shortcuts'), acao: onShortcuts },
                { rotulo: t('pro.about'), acao: onAbout, separadorAntes: true }
            ]
        }
    ];

    const ferramentas: { rotulo: string; acao: () => void; ativo?: boolean; titulo?: string }[] = [
        { rotulo: t('pro.refreshDevices'), acao: onRefreshDevices },
        { rotulo: t('pro.usb'), acao: onUsb },
        { rotulo: t('pro.wireless'), acao: onWireless },
        { rotulo: t('pro.pair'), acao: onPair },
        { rotulo: t('pro.sendFiles'), acao: onSendFiles },
        { rotulo: t('pro.record'), acao: onToggleRecord, ativo: recordOn },
        { rotulo: t('pro.fullScreen'), acao: onToggleFullscreen, ativo: fullscreenOn },
        { rotulo: t('pro.shortcuts'), acao: onShortcuts }
    ];

    return (
        <header className="tx-cabecalho" ref={barraRef}>
            {showHelp && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
                    <div className="tx-dialogo max-w-md w-full p-5">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold flex items-center gap-2">
                                <HelpCircle size={16} /> {t('header.manualSetupGuide')}
                            </h3>
                            <button onClick={() => setShowHelp(false)} className="tx-btn-icone" aria-label={t('common.close')}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="space-y-4 text-[13px] leading-relaxed">
                            <p>{t('header.manualSetupIntro')}</p>
                            <ol className="list-decimal list-inside space-y-3">
                                <li>{t('header.manualStep1')}</li>
                                <li>{t('header.manualStep2')}</li>
                                <li>
                                    {t('header.manualStep3Before')} <span className="font-bold inline-flex items-center gap-1 px-1.5 py-0.5 tx-chip"><FolderOpen size={10} /> {t('header.manualStep3Browse')}</span> {t('header.manualStep3After')}
                                </li>
                                <li>{t('header.manualStep4Before')} <span className="font-bold">{t('header.manualStep4Executable')}</span> {t('header.manualStep4After')}</li>
                            </ol>
                            <div className="pt-3 tx-divisor-topo">
                                <p className="tx-texto-suave italic">{t('header.manualNote')}</p>
                            </div>
                        </div>
                        <button onClick={() => setShowHelp(false)} className="tx-btn tx-btn-destaque w-full mt-5">
                            {t('header.gotIt')}
                        </button>
                    </div>
                </div>
            )}

            {/* Barra de título */}
            <div className="tx-barra-titulo">
                <div className="tx-titulo-esquerda">
                    <img src="/logo-transparente.png" alt="" className="tx-logo" />
                    <div className="tx-titulo-textos">
                        <div className="tx-titulo-linha">
                            <h1>TRANSMITINDO</h1>
                            <span className="tx-versao">V{version}</span>
                        </div>
                        <span className="tx-assinatura">Criado por: André Lima - Salvador - BA - Brasil</span>
                    </div>
                </div>
                <div className="tx-titulo-centro">
                    {deviceLabel
                        ? `${t('pro.untitled')} — ${t('pro.transmissionOf', { device: deviceLabel })}`
                        : t('pro.untitled')}
                </div>
                <div className="tx-titulo-direita" />
            </div>

            {/* Barra de menus */}
            <div className="tx-barra-menus">
                <nav className="tx-menus" aria-label={t('pro.menuFile')}>
                    {menus.map((menu) => (
                        <div key={menu.id} className="tx-menu-wrap">
                            <button
                                className={`tx-menu-btn ${menuAberto === menu.id ? 'tx-menu-btn-aberto' : ''}`}
                                onClick={() => setMenuAberto(menuAberto === menu.id ? null : menu.id)}
                                onMouseEnter={() => { if (menuAberto && menuAberto !== menu.id) setMenuAberto(menu.id); }}
                                aria-haspopup="menu"
                                aria-expanded={menuAberto === menu.id}
                            >
                                {menu.rotulo}
                            </button>
                            {menuAberto === menu.id && menu.id !== 'opcoes' && (
                                <div className="tx-menu-lista" role="menu">
                                    {menu.itens.map((item) => (
                                        <div key={item.rotulo}>
                                            {item.separadorAntes && <div className="tx-menu-separador" />}
                                            <button
                                                className="tx-menu-item"
                                                role="menuitem"
                                                onClick={() => { setMenuAberto(null); item.acao(); }}
                                            >
                                                <span className="tx-menu-marca">{item.marcado ? <Check size={12} /> : null}</span>
                                                {item.rotulo}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {menuAberto === menu.id && menu.id === 'opcoes' && (
                                <div className="tx-menu-lista tx-menu-opcoes" role="menu">
                                    <div className="tx-menu-secao">{t('pro.appearance')}</div>
                                    <div className="tx-temas-linha">
                                        {TEMAS.map((th, idx) => (
                                            <button
                                                key={th.id}
                                                onClick={() => onThemeChange(th.id)}
                                                className={`tx-tema-bola ${currentTheme === th.id ? 'tx-tema-bola-ativa' : ''}`}
                                                style={{ backgroundColor: th.color }}
                                                aria-label={`${t('header.themeLabel')} ${idx + 1}`}
                                                title={`${t('header.themeLabel')} ${idx + 1}`}
                                            />
                                        ))}
                                    </div>
                                    <div className="tx-modos-linha">
                                        {([
                                            { id: 'light' as const, Icon: Sun, label: t('header.colorModes.light') },
                                            { id: 'dark' as const, Icon: Moon, label: t('header.colorModes.dark') },
                                            { id: 'system' as const, Icon: Monitor, label: t('header.colorModes.system') }
                                        ] as const).map(({ id, Icon, label }) => (
                                            <button
                                                key={id}
                                                onClick={() => onColorModeChange(id)}
                                                className={`tx-btn tx-btn-pequeno ${colorMode === id ? 'tx-btn-ativo' : ''}`}
                                                title={label}
                                            >
                                                <Icon size={12} /> {label}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="tx-menu-separador" />
                                    <div className="tx-menu-secao">{t('pro.language')}</div>
                                    {SUPPORTED_LOCALES.map((loc: Locale) => (
                                        <button
                                            key={loc}
                                            className="tx-menu-item"
                                            role="menuitem"
                                            onClick={() => { setLocale(loc); setMenuAberto(null); }}
                                        >
                                            <span className="tx-menu-marca">{loc === locale ? <Check size={12} /> : null}</span>
                                            {translations.languages[loc]}
                                        </button>
                                    ))}
                                    <div className="tx-menu-separador" />
                                    <div className="tx-menu-secao">{t('header.scrcpyEngine')}</div>
                                    {!binaryStatus.found && !isDownloading && (
                                        <button className="tx-menu-item" role="menuitem" onClick={() => { setMenuAberto(null); onDownload(); }}>
                                            <span className="tx-menu-marca"><Download size={12} /></span>
                                            {t('pro.downloadEngine')}
                                        </button>
                                    )}
                                    <button className="tx-menu-item" role="menuitem" onClick={() => { setMenuAberto(null); onSetPath(); }}>
                                        <span className="tx-menu-marca"><FolderOpen size={12} /></span>
                                        {t('pro.engineFolder')}
                                    </button>
                                    <button className="tx-menu-item" role="menuitem" onClick={() => { setMenuAberto(null); onResetPath(); }}>
                                        <span className="tx-menu-marca"><RefreshCcw size={12} /></span>
                                        {t('pro.resetEnginePath')}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </nav>
                <div className="tx-menus-direita">
                    <span className={`tx-motor ${binaryStatus.found ? 'tx-motor-pronto' : 'tx-motor-espera'}`} title={binaryStatus.message}>
                        {isDownloading
                            ? t('header.syncingComponents', { progress: downloadProgress })
                            : binaryStatus.found ? t('header.scrcpyReady').toUpperCase() : binaryStatus.message}
                        <span className={`tx-led ${binaryStatus.found ? 'tx-led-ok' : 'tx-led-espera'}`} />
                    </span>
                    <button className="tx-idioma" onClick={() => setMenuAberto(menuAberto === 'opcoes' ? null : 'opcoes')} title={t('header.languageLabel')}>
                        {translations.languages[locale].toUpperCase()} <ChevronDown size={11} />
                    </button>
                </div>
            </div>

            {/* Barra de ferramentas */}
            <div className="tx-barra-ferramentas">
                <div className="tx-ferramentas">
                    {ferramentas.map((f) => (
                        <button
                            key={f.rotulo}
                            className={`tx-btn ${f.ativo ? 'tx-btn-ativo' : ''}`}
                            onClick={f.acao}
                            aria-pressed={f.ativo !== undefined ? f.ativo : undefined}
                        >
                            {f.rotulo}
                        </button>
                    ))}
                    {!binaryStatus.found && (
                        <button className="tx-btn tx-btn-alerta" onClick={() => setShowHelp(true)} title={t('header.setupHelpTitle')}>
                            <HelpCircle size={13} /> {t('header.setupHelp')}
                        </button>
                    )}
                </div>
                <span className="tx-assinatura tx-assinatura-barra">Criado por: André Lima - Salvador - BA - Brasil</span>
            </div>
        </header>
    );
}
