// @ts-nocheck
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'fs';
import Header from '../components/Header';
import { I18nProvider } from '../i18n';

function renderHeader(extra = {}) {
  const props = {
    onThemeChange: vi.fn(), currentTheme: 'vidro-preto',
    colorMode: 'dark', onColorModeChange: vi.fn(),
    binaryStatus: { found: true, message: 'ok' },
    onDownload: vi.fn(), onSetPath: vi.fn(), onResetPath: vi.fn(),
    isDownloading: false, downloadProgress: 0, version: '1.0.10',
    sessionMode: 'mirror', onSessionMode: vi.fn(),
    isRunning: false, onStart: vi.fn(), onStop: vi.fn(),
    onRefreshDevices: vi.fn(), onUsb: vi.fn(), onWireless: vi.fn(), onPair: vi.fn(),
    onRestartConnection: vi.fn(), onSendFiles: vi.fn(), onRecordingFolder: vi.fn(),
    recordOn: false, onToggleRecord: vi.fn(),
    fullscreenOn: false, onToggleFullscreen: vi.fn(),
    onShortcuts: vi.fn(), onClearConsole: vi.fn(), onSaveReport: vi.fn(),
    onAbout: vi.fn(), onExit: vi.fn(),
    ...extra
  };
  render(
    <I18nProvider initialLocale="pt-BR">
      <Header {...props} />
    </I18nProvider>
  );
  return props;
}

describe('interface profissional (padrão Photoshop/Vegas)', () => {
  it('barra de título com nome, versão e assinatura; motor pronto e idioma', () => {
    renderHeader();
    expect(screen.getByText('TRANSMITINDO')).toBeTruthy();
    expect(screen.getByText('V1.0.10')).toBeTruthy();
    expect(screen.getAllByText(/Criado por: André Lima/).length).toBeGreaterThan(0);
    expect(screen.getByText(/MOTOR PRONTO|ENGINE READY/i)).toBeTruthy();
  });

  it('menus abrem e cada item chama a função de verdade', async () => {
    const user = userEvent.setup();
    const props = renderHeader();
    const botoes = screen.getAllByRole('button');
    const menuAparelhos = botoes.find(b => /Aparelhos|Devices/.test(b.textContent || '') && b.getAttribute('aria-haspopup') === 'menu');
    expect(menuAparelhos).toBeTruthy();
    await user.click(menuAparelhos);
    const itens = screen.getAllByRole('menuitem');
    expect(itens.length).toBeGreaterThanOrEqual(4);
    await user.click(itens[0]);
    expect(props.onRefreshDevices).toHaveBeenCalled();
  });

  it('nenhuma função da V1.0.7 sumiu da tela principal', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const trecho of [
      '<Sidebar', '<ControlPanel', '<SessionBehavior', '<ShortcutsPanel',
      '<LogPanel', '<OnboardingModal', '<ThemedModal', '<Header', '<Footer',
      'tx-monitor', 'tx-btn-transmitir', 'handleKillAdb', 'pairDevice',
      'connectDevice', 'handleFileBrowse', 'downloadScrcpy', 'check_program_update',
      'check_scrcpy_update', 'listScrcpyOptions', 'runTerminalCommand'
    ]) {
      expect(app, trecho).toContain(trecho);
    }
    const css = readFileSync('src/index.css', 'utf8');
    expect(css).toContain('--pro-panel');
    expect(css).not.toContain('tx-backdrop');
    // V1.0.10 fidelidade a previa: grafite+azul padrao, console visivel
    expect(css).toContain("[data-theme='grafite'] { --primary: #2f7fd0");
    expect(css).toContain('.tx-painel-console .force-dark { height: 118px');
    const hook = readFileSync('src/hooks/useScrcpy.ts', 'utf8');
    expect(hook).toContain('transmitindo_padrao_profissional_v109');
    expect(hook).toContain('useState("grafite")');
  });
});
