import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialProposal,
  getAdjacentStation,
  getCameraPoseForStation,
  reorderScreenPiece,
  setAccentColor,
  setButtonStyle,
  setFontSize,
  setThemeMode,
  slugifyFilename,
  toggleExtraPiece,
  toggleScreenPiece,
  updateProposalIdentity,
  validateProposal,
} from './workshopStore';

test('initial proposal has sensible starter screens, dark yellow style, and extras', () => {
  const initial = createInitialProposal();
  assert.deepEqual(initial.screens, ['inicial', 'catalogo']);
  assert.equal(initial.style.theme, 'escuro');
  assert.equal(initial.style.accentColor, 'amarelo');
  assert.equal(initial.style.buttonStyle, 'arredondados');
  assert.equal(initial.style.fontSize, 'padrao');
  assert.deepEqual(initial.extras, ['busca', 'whatsapp']);
  assert.equal(initial.submitted, false);
});

test('toggleScreenPiece adds, activates, and removes screens cleanly', () => {
  const s0 = createInitialProposal();
  const added = toggleScreenPiece(s0, 'pagamentos');
  assert.equal(added.action, 'added');
  assert.deepEqual(added.next.screens, ['inicial', 'catalogo', 'pagamentos']);
  assert.equal(added.next.activePreviewScreen, 'pagamentos');

  const removed = toggleScreenPiece(added.next, 'pagamentos');
  assert.equal(removed.action, 'removed');
  assert.deepEqual(removed.next.screens, ['inicial', 'catalogo']);
  assert.equal(removed.next.activePreviewScreen, 'inicial');
});

test('reorderScreenPiece reorders screens without mutating original state', () => {
  const s0 = createInitialProposal();
  const s1 = toggleScreenPiece(s0, 'agenda').next;
  const reordered = reorderScreenPiece(s1, 2, 0);
  assert.deepEqual(reordered.screens, ['agenda', 'inicial', 'catalogo']);
  assert.deepEqual(s1.screens, ['inicial', 'catalogo', 'agenda']);

  // Out-of-bounds is a no-op
  assert.equal(reorderScreenPiece(reordered, -1, 1), reordered);
  assert.equal(reorderScreenPiece(reordered, 0, 99), reordered);
});

test('visual style setters update theme, accent color, button style, and font size', () => {
  let state = createInitialProposal();
  state = setThemeMode(state, 'claro');
  state = setAccentColor(state, 'violeta');
  state = setButtonStyle(state, 'retos');
  state = setFontSize(state, 'grandes');

  assert.deepEqual(state.style, {
    theme: 'claro',
    accentColor: 'violeta',
    buttonStyle: 'retos',
    fontSize: 'grandes',
  });
});

test('toggleExtraPiece adds and removes extras and returns preview to inicial when added', () => {
  let state = createInitialProposal();
  state = toggleScreenPiece(state, 'perfil').next;
  assert.equal(state.activePreviewScreen, 'perfil');

  const added = toggleExtraPiece(state, 'mapa');
  assert.equal(added.action, 'added');
  assert.ok(added.next.extras.includes('mapa'));
  assert.equal(added.next.activePreviewScreen, 'inicial');

  const removed = toggleExtraPiece(added.next, 'mapa');
  assert.equal(removed.action, 'removed');
  assert.ok(!removed.next.extras.includes('mapa'));
});

test('validateProposal enforces non-empty appName, visitorName, and at least one screen', () => {
  let state = createInitialProposal();
  const emptyCheck = validateProposal(state);
  assert.equal(emptyCheck.valid, false);
  assert.ok(emptyCheck.errors.appName);
  assert.ok(emptyCheck.errors.visitorName);

  state = updateProposalIdentity(state, {
    appName: 'Padaria Sol Nascente',
    visitorName: 'Marina Souza',
  });
  assert.equal(validateProposal(state).valid, true);

  // Removing all screens triggers screens validation error
  state = toggleScreenPiece(state, 'inicial').next;
  state = toggleScreenPiece(state, 'catalogo').next;
  const noScreens = validateProposal(state);
  assert.equal(noScreens.valid, false);
  assert.ok(noScreens.errors.screens);
});

test('station navigation and camera pose helper stay within corridor bounds', () => {
  assert.equal(getAdjacentStation('inicio', -1), 'inicio');
  assert.equal(getAdjacentStation('inicio', 1), 'servicos');
  assert.equal(getAdjacentStation('resumo', 1), 'contato');
  assert.equal(getAdjacentStation('contato', 1), 'contato');

  const desktopWorkshop = getCameraPoseForStation('oficina', false);
  const mobileWorkshop = getCameraPoseForStation('oficina', true);
  assert.notEqual(desktopWorkshop.position[2], mobileWorkshop.position[2]);
});

test('slugifyFilename produces clean ASCII filenames for PDF export', () => {
  assert.equal(slugifyFilename('Café & Pão Caetité!'), 'cafe-pao-caetite');
  assert.equal(slugifyFilename('   '), 'meu-app');
});
