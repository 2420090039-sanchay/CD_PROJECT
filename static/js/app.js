const sourceInput = document.getElementById('source-input');
const lineNumbers = document.getElementById('line-numbers');
const compileBtn = document.getElementById('compile-btn');
const clearBtn = document.getElementById('clear-btn');
const exampleBtn = document.getElementById('example-btn');
const pipelineSteps = Array.from(document.querySelectorAll('.pipeline-step'));
const pipelineFooter = document.getElementById('pipeline-footer');
const tokensTable = document.getElementById('tokens-table');
const tokenCountPill = document.getElementById('token-count-pill');
const astTree = document.getElementById('ast-tree');
const pseudocodeOutput = document.getElementById('pseudocode-output');
const tacOutput = document.getElementById('tac-output');
const statusChip = document.getElementById('status-chip');
const statusMessage = document.getElementById('status-message');
const statTokens = document.getElementById('stat-tokens');
const statStatements = document.getElementById('stat-statements');
const statAstNodes = document.getElementById('stat-ast-nodes');
const statTac = document.getElementById('stat-tac');
const statTime = document.getElementById('stat-time');
const toast = document.getElementById('toast');
const spinnerOverlay = document.getElementById('spinner-overlay');
const spinnerText = document.getElementById('spinner-text');
const copyAstBtn = document.getElementById('copy-ast');
const copyTacBtn = document.getElementById('copy-tac');
const copyPseudocodeBtn = document.getElementById('copy-pseudocode');
const copyTokensBtn = document.getElementById('copy-tokens');
const generateReportBtn = document.getElementById('generate-report');
const themeToggleBtn = document.getElementById('theme-toggle');
const modeToggleBtn = document.getElementById('mode-toggle-btn');
const prevStepBtn = document.getElementById('prev-step');
const nextStepBtn = document.getElementById('next-step');
const stepLabel = document.getElementById('step-label');
const stepDescription = document.getElementById('step-description');
const logBody = document.getElementById('log-body');
const clearLogsBtn = document.getElementById('clear-logs');
const exampleButtons = document.getElementById('example-buttons');
const editorOverlay = document.getElementById('editor-overlay');
const editorHighlights = document.getElementById('editor-highlights');
const editorPlaceholder = sourceInput.placeholder;
const errorAlert = document.getElementById('error-alert');
const symbolTableContainer = document.getElementById('symbol-table');
const astViewport = document.getElementById('ast-tree');
const currentTime = document.getElementById('current-time');

const examples = {
  arithmetic: 'input a\ninput b\nfind the sum of a and b',
  input: 'input a\ninput b',
  if: 'if a is greater than b then print a',
  ifelse: 'if a is greater than b then print a otherwise print b',
  loop: 'repeat 5 times print hello',
};

const loadingMessages = [
  'Initializing Compiler...',
  'Running Lexer...',
  'Parsing Input...',
  'Building AST...',
  'Generating Intermediate Representation...',
  'Generating Three Address Code...',
  'Compilation Complete.',
];

const steps = [
  {
    title: 'Lexical Analysis',
    description: 'Review tokens produced by the lexer.',
    render: (data) => {
      renderTokens(data.tokens);
      toggleCardVisibility(['tokens-card'], true);
    },
  },
  {
    title: 'Parsing',
    description: 'Inspect the parsed AST structure produced by the compiler.',
    render: (data) => {
      renderAst(data.ast_tree);
      toggleCardVisibility(['ast-card'], true);
    },
  },
  {
    title: 'Intermediate Representation',
    description: 'View the generated pseudocode for the compiled input.',
    render: (data) => {
      animateText(pseudocodeOutput, data.pseudocode || 'No pseudocode generated.');
      toggleCardVisibility(['pseudocode-card'], true);
    },
  },
  {
    title: 'Three Address Code',
    description: 'Review the final three-address code output.',
    render: (data) => {
      animateText(tacOutput, data.tac || 'No three address code generated.');
      toggleCardVisibility(['tac-card'], true);
    },
  },
  {
    title: 'Compilation Summary',
    description: 'Compare compiler statistics, symbol table, and final status.',
    render: (data) => {
      animateStatistics(data.statistics);
      renderSymbolTable(data.symbol_table);
      toggleCardVisibility(['stats-card', 'status-card', 'symbol-table-card'], true);
    },
  },
];

let activeMode = 'normal';
let currentStepIndex = 0;
let currentCompileData = null;
let loadingInterval = null;
let pipelineTrain = null;

function updateTimeDisplay() {
  const now = new Date();
  currentTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function updateLineNumbers() {
  const lines = sourceInput.value.split('\n').length;
  lineNumbers.innerHTML = Array.from({ length: lines }, (_, index) => `<div>${index + 1}</div>`).join('');
  sourceInput.classList.toggle('has-content', !!sourceInput.value.trim());
}

function togglePlaceholder() {
  if (sourceInput.value.trim()) {
    sourceInput.placeholder = '';
  } else {
    sourceInput.placeholder = editorPlaceholder;
  }
}

function setPipeline(index = 0) {
  pipelineSteps.forEach((step, idx) => {
    step.classList.toggle('active', idx === index);
  });
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = 'toast visible';
  toast.style.background = type === 'error' ? 'rgba(220, 38, 38, 0.92)' : 'rgba(19, 35, 75, 0.96)';
  setTimeout(() => {
    toast.classList.remove('visible');
  }, 2800);
}

function logMessage(message, success = false) {
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `
    <span>${success ? '✔' : '>'}</span>
    <div class="log-message">${message}</div>
  `;
  logBody.appendChild(entry);
  logBody.scrollTop = logBody.scrollHeight;
}

function clearLogs() {
  logBody.innerHTML = '';
}

function toggleCardVisibility(cardIds, visible) {
  const cards = document.querySelectorAll('.result-card');
  cards.forEach((card) => {
    card.style.display = visible && cardIds.includes(card.id) ? '' : 'none';
  });
}

function renderTokens(tokens) {
  if (!tokens.length) {
    tokensTable.innerHTML = '<div class="code-block">No tokens available.</div>';
    tokenCountPill.textContent = '0 tokens';
    return;
  }

  tokenCountPill.textContent = `${tokens.length} tokens`;
  const rows = tokens
    .map(
      (token) => `<tr><td>${token.number}</td><td>${token.lexeme}</td><td>${token.type}</td><td>${token.line}</td></tr>`
    )
    .join('');

  tokensTable.innerHTML = `
    <table>
      <thead>
        <tr><th>#</th><th>Lexeme</th><th>Token Type</th><th>Line</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderAst(treeData) {
  astTree.innerHTML = '';
  treeData.forEach((node) => {
    const treeElement = createNodeElement(node);
    astTree.appendChild(treeElement);
  });
}

function createNodeElement(node) {
  const item = document.createElement('div');
  item.className = 'tree-item';
  const label = document.createElement('div');
  label.className = 'tree-label';
  label.innerHTML = `<span>•</span><strong>${node.label}</strong>`;
  item.appendChild(label);

  if (node.children && node.children.length) {
    const branch = document.createElement('div');
    branch.className = 'tree-branch';
    node.children.forEach((child) => {
      branch.appendChild(createNodeElement(child));
    });
    item.appendChild(branch);
    label.addEventListener('click', () => {
      branch.classList.toggle('collapsed');
    });
  }

  return item;
}

function animateText(container, text) {
  container.textContent = '';
  return new Promise((resolve) => {
    let index = 0;
    const writer = setInterval(() => {
      if (index >= text.length) {
        clearInterval(writer);
        resolve();
        return;
      }
      container.textContent += text[index++];
    }, 14);
  });
}

function updateStatus(success, message) {
  statusChip.textContent = success ? 'Success' : 'Failed';
  statusChip.className = `status-chip ${success ? 'success' : 'error'}`;
  statusMessage.textContent = message;
}

function animateCounter(element, endValue, suffix = '') {
  const startValue = 0;
  const duration = 700;
  const startTime = performance.now();

  function tick(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const value = Math.floor(progress * (endValue - startValue) + startValue);
    element.textContent = `${value}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = `${endValue}${suffix}`;
    }
  }

  requestAnimationFrame(tick);
}

function updateStatistics(stats) {
  animateCounter(statTokens, stats.tokenCount);
  animateCounter(statStatements, stats.statementCount);
  animateCounter(statAstNodes, stats.astNodeCount);
  animateCounter(statTac, stats.tacInstructionCount);
  animateCounter(statTime, stats.compilationTimeMs, ' ms');
}

function renderSymbolTable(symbols) {
  if (!symbols || !symbols.length) {
    symbolTableContainer.innerHTML = '<div class="code-block">No symbols discovered from the current input.</div>';
    return;
  }

  const rows = symbols
    .map(
      (symbol) => `<tr><td>${symbol.identifier}</td><td>${symbol.category}</td><td>${symbol.scope}</td></tr>`
    )
    .join('');

  symbolTableContainer.innerHTML = `
    <table>
      <thead>
        <tr><th>Identifier</th><th>Category</th><th>Scope</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function copyText(value, label) {
  navigator.clipboard.writeText(value).then(() => {
    showToast(`${label} copied to clipboard.`);
  });
}

function copyTokens() {
  if (!tokensTable.innerText.trim()) {
    showToast('No tokens to copy.', 'error');
    return;
  }
  copyText(tokensTable.innerText, 'Tokens');
}

function copyAst() {
  copyText(astTree.innerText.trim(), 'AST');
}

function copyPseudocode() {
  copyText(pseudocodeOutput.textContent.trim(), 'Pseudocode');
}

function copyTac() {
  copyText(tacOutput.textContent.trim(), 'TAC');
}

function downloadReport() {
  if (!currentCompileData) {
    showToast('Compile before exporting a report.', 'error');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ compress: true });
  const now = new Date();
  const header = `Natural Language to Intermediate Code Generator Report`;
  const metadata = `Date: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
  const summary = `Status: ${currentCompileData.status.toUpperCase()}`;
  const content = [header, metadata, '', summary, '', 'Input Program:', sourceInput.value.trim(), '', 'Tokens:', currentCompileData.tokens.map((token) => `${token.number}. ${token.lexeme} (${token.type})`).join('\n'), '', 'Pseudocode:', currentCompileData.pseudocode, '', 'Three Address Code:', currentCompileData.tac, '', 'Symbol Table:'];

  const symbolLines = currentCompileData.symbol_table.length
    ? currentCompileData.symbol_table.map((symbol) => `${symbol.identifier} | ${symbol.category} | ${symbol.scope}`)
    : ['No symbols discovered.'];

  content.push(...symbolLines, '', 'Statistics:');
  content.push(`Tokens: ${currentCompileData.statistics.tokenCount}`, `Statements: ${currentCompileData.statistics.statementCount}`, `AST Nodes: ${currentCompileData.statistics.astNodeCount}`, `TAC Instructions: ${currentCompileData.statistics.tacInstructionCount}`, `Compilation Time: ${currentCompileData.statistics.compilationTimeMs} ms`);

  let y = 16;
  doc.setFontSize(14);
  doc.text(content[0], 14, y);
  doc.setFontSize(10);
  y += 10;
  content.slice(1).forEach((line) => {
    if (y > 280) {
      doc.addPage();
      y = 16;
    }
    doc.text(line, 14, y);
    y += 7;
  });

  doc.save('compiler_report.pdf');
}

function handleError(message, errors = []) {
  errorAlert.style.display = 'block';
  errorAlert.innerHTML = `<strong>${message}</strong>${errors.length ? `<div>${errors.join(', ')}</div>` : ''}`;
  updateStatus(false, message);
  logMessage(message, false);
}

function clearError() {
  errorAlert.style.display = 'none';
  errorAlert.innerHTML = '';
}

function createPipelineTrain() {
  if (pipelineTrain) {
    pipelineTrain.remove();
  }
  pipelineTrain = document.createElement('div');
  pipelineTrain.className = 'pipeline-train';
  pipelineFooter.appendChild(pipelineTrain);
}

function animatePipeline() {
  return new Promise((resolve) => {
    const steps = pipelineSteps.length;
    createPipelineTrain();
    let current = 0;
    setPipeline(0);
    const duration = 2500;
    const interval = duration / (steps - 1);

    const animation = setInterval(() => {
      if (current >= steps) {
        clearInterval(animation);
        pipelineTrain.remove();
        resolve();
        return;
      }
      setPipeline(current);
      current += 1;
    }, interval);
  });
}

function clearHighlights() {
  editorHighlights.innerHTML = '';
}

function animateEditorLines() {
  clearHighlights();
  const lines = sourceInput.value.split('\n');
  const lineHeight = parseFloat(getComputedStyle(sourceInput).lineHeight) || 26;
  lines.forEach((_, index) => {
    const highlight = document.createElement('div');
    highlight.className = 'editor-highlight';
    highlight.style.top = `${22 + index * lineHeight}px`;
    highlight.style.height = `${lineHeight}px`;
    highlight.innerHTML = `<span>✔</span>`;
    editorHighlights.appendChild(highlight);
  });

  Array.from(editorHighlights.children).forEach((highlight, idx) => {
    setTimeout(() => {
      highlight.classList.add('active');
    }, idx * 350);
  });
}

function resetAllCards() {
  const cards = document.querySelectorAll('.result-card');
  cards.forEach((card) => {
    card.style.display = '';
  });
  astTree.innerHTML = '';
  tokensTable.innerHTML = '<div class="code-block">No tokens available.</div>';
  pseudocodeOutput.textContent = '';
  tacOutput.textContent = '';
  symbolTableContainer.innerHTML = '<div class="code-block">No symbols discovered from the current input.</div>';
}

function setStepMode(enabled) {
  activeMode = enabled ? 'step' : 'normal';
  modeToggleBtn.textContent = enabled ? 'Step-by-Step Mode' : 'Normal Mode';
  prevStepBtn.disabled = !enabled;
  nextStepBtn.disabled = !enabled;
  if (!enabled) {
    document.querySelector('.step-panel').style.opacity = '0.85';
  } else {
    document.querySelector('.step-panel').style.opacity = '1';
  }
  resetAllCards();
  if (currentCompileData && enabled) {
    currentStepIndex = 0;
    renderCurrentStep();
  }
}

function renderCurrentStep() {
  if (!currentCompileData) return;
  const step = steps[currentStepIndex];
  stepLabel.textContent = `Step ${currentStepIndex + 1}`;
  stepDescription.textContent = step.description;
  toggleCardVisibility(['tokens-card', 'ast-card', 'pseudocode-card', 'tac-card', 'stats-card', 'status-card', 'symbol-table-card'], false);
  clearHighlights();
  step.render(currentCompileData);
  prevStepBtn.disabled = currentStepIndex === 0;
  nextStepBtn.disabled = currentStepIndex === steps.length - 1;
}

function nextStep() {
  if (currentStepIndex < steps.length - 1) {
    currentStepIndex += 1;
    renderCurrentStep();
  }
}

function previousStep() {
  if (currentStepIndex > 0) {
    currentStepIndex -= 1;
    renderCurrentStep();
  }
}

function startLoadingCycle() {
  let index = 0;
  spinnerText.textContent = loadingMessages[index];
  loadingInterval = setInterval(() => {
    index = (index + 1) % loadingMessages.length;
    spinnerText.textContent = loadingMessages[index];
  }, 1200);
}

function stopLoadingCycle() {
  clearInterval(loadingInterval);
  loadingInterval = null;
}

async function compile() {
  clearError();
  clearLogs();

  const source = sourceInput.value.trim();
  if (!source) {
    showToast('Please enter valid source statements.', 'error');
    handleError('Enter source statements before compiling.');
    return;
  }

  spinnerOverlay.classList.add('active');
  startLoadingCycle();
  setPipeline(0);
  updateStatus(true, 'Compiling...');
  logMessage('Initializing compiler...');

  try {
    const response = await fetch('/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source }),
    });
    const data = await response.json();
    currentCompileData = data;

    if (data.status !== 'success') {
      handleError(data.message || 'Compilation failed.', data.errors || []);
      stopLoadingCycle();
      spinnerOverlay.classList.remove('active');
      return;
    }

    logMessage('Running lexical analysis...', true);
    renderTokens(data.tokens);
    logMessage('Tokens generated.', true);
    logMessage('Running parser...', true);
    renderAst(data.ast_tree);
    logMessage('Parse successful.', true);
    logMessage('Building AST...', true);
    renderSymbolTable(data.symbol_table);
    logMessage('AST generated.', true);
    logMessage('Generating pseudocode...', true);
    await animateText(pseudocodeOutput, data.pseudocode || 'No pseudocode generated.');
    logMessage('Pseudocode generated.', true);
    logMessage('Generating three-address code...', true);
    await animateText(tacOutput, data.tac || 'No three address code generated.');
    logMessage('TAC generated.', true);
    logMessage('Compilation successful.', true);
    updateStatistics(data.statistics);
    updateStatus(true, data.message);
    renderSymbolTable(data.symbol_table);
    await animatePipeline();
    animateEditorLines();

    if (activeMode === 'step') {
      currentStepIndex = 0;
      renderCurrentStep();
    }

    showToast('Compilation completed successfully.');
  } catch (err) {
    console.error(err);
    handleError('Server error during compilation.');
  } finally {
    stopLoadingCycle();
    spinnerOverlay.classList.remove('active');
  }
}

function initialize() {
  updateLineNumbers();
  updateTimeDisplay();
  setInterval(updateTimeDisplay, 1000);
  clearLogs();
  setStepMode(false);
}

sourceInput.addEventListener('input', () => {
  updateLineNumbers();
  togglePlaceholder();
});
clearBtn.addEventListener('click', () => {
  sourceInput.value = '';
  updateLineNumbers();
  tokensTable.innerHTML = '<div class="code-block">No tokens available.</div>';
  astTree.innerHTML = '<div class="code-block">No AST data available.</div>';
  pseudocodeOutput.textContent = '';
  tacOutput.textContent = '';
  symbolTableContainer.innerHTML = '<div class="code-block">No symbols discovered from the current input.</div>';
  updateStatistics({ tokenCount: 0, statementCount: 0, astNodeCount: 0, tacInstructionCount: 0, compilationTimeMs: 0 });
  updateStatus(true, 'Ready');
  clearError();
  clearLogs();
  clearHighlights();
});
compileBtn.addEventListener('click', compile);
exampleBtn.addEventListener('click', () => {
  sourceInput.value = `${examples.input}\n${examples.if}\n${examples.ifelse}\n${examples.loop}`;
  updateLineNumbers();
});
exampleButtons.addEventListener('click', (event) => {
  const example = event.target.dataset.example;
  if (!example) return;
  sourceInput.value = examples[example];
  updateLineNumbers();
});
copyTokensBtn.addEventListener('click', copyTokens);
copyAstBtn.addEventListener('click', copyAst);
copyPseudocodeBtn.addEventListener('click', copyPseudocode);
copyTacBtn.addEventListener('click', copyTac);
generateReportBtn.addEventListener('click', downloadReport);
modeToggleBtn.addEventListener('click', () => setStepMode(activeMode !== 'step'));
prevStepBtn.addEventListener('click', previousStep);
nextStepBtn.addEventListener('click', nextStep);
clearLogsBtn.addEventListener('click', clearLogs);
themeToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  themeToggleBtn.textContent = document.body.classList.contains('light-theme') ? 'Light Mode' : 'Dark Mode';
});

initialize();
