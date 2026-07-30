document.addEventListener('DOMContentLoaded', () => {
  const display = document.getElementById('passwordDisplay');
  const copyBtn = document.getElementById('copyBtn');
  const copyText = document.getElementById('copyText');
  const lengthSlider = document.getElementById('lengthSlider');
  const lengthValue = document.getElementById('lengthValue');
  const generateBtn = document.getElementById('generateBtn');
  const strengthBar = document.getElementById('strengthBar');
  const strengthText = document.getElementById('strengthText');

  const options = {
    uppercase: document.getElementById('uppercaseOpt'),
    lowercase: document.getElementById('lowercaseOpt'),
    numbers: document.getElementById('numbersOpt'),
    symbols: document.getElementById('symbolsOpt')
  };

  const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
  };

  // Atualiza a interface do comprimento
  lengthSlider.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
    generatePassword();
  });

  // Função para gerar a senha com Crypto API para maior segurança
  function generatePassword() {
    let availableChars = '';
    let requiredChars = [];

    // Adiciona ao menos um caractere de cada grupo selecionado
    if (options.uppercase.checked) {
      availableChars += CHAR_SETS.uppercase;
      requiredChars.push(getRandomChar(CHAR_SETS.uppercase));
    }
    if (options.lowercase.checked) {
      availableChars += CHAR_SETS.lowercase;
      requiredChars.push(getRandomChar(CHAR_SETS.lowercase));
    }
    if (options.numbers.checked) {
      availableChars += CHAR_SETS.numbers;
      requiredChars.push(getRandomChar(CHAR_SETS.numbers));
    }
    if (options.symbols.checked) {
      availableChars += CHAR_SETS.symbols;
      requiredChars.push(getRandomChar(CHAR_SETS.symbols));
    }

    if (!availableChars) {
      display.value = '';
      updateMeter(0, 'Selecione uma opção');
      return;
    }

    const length = parseInt(lengthSlider.value, 10);
    let passwordArray = [...requiredChars];

    // Preenche o restante do tamanho da senha
    for (let i = passwordArray.length; i < length; i++) {
      passwordArray.push(getRandomChar(availableChars));
    }

    // Mistura o array de caracteres
    passwordArray = shuffleArray(passwordArray);

    const password = passwordArray.join('');
    display.value = password;
    evaluateStrength(password);
  }

  // Gera caractere aleatório seguro usando Web Crypto API
  function getRandomChar(str) {
    const randomBuffer = new Uint32Array(1);
    window.crypto.getRandomValues(randomBuffer);
    return str[randomBuffer[0] % str.length];
  }

  // Algoritmo de embaralhamento (Fisher-Yates)
  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const randomBuffer = new Uint32Array(1);
      window.crypto.getRandomValues(randomBuffer);
      const j = randomBuffer[0] % (i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Avaliação do nível da senha
  function evaluateStrength(password) {
    let score = 0;
    const len = password.length;

    if (len >= 12) score += 1;
    if (len >= 16) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 2) {
      updateMeter(25, 'Fraca', 'var(--color-weak)');
    } else if (score === 3) {
      updateMeter(50, 'Média', 'var(--color-medium)');
    } else if (score === 4) {
      updateMeter(75, 'Forte', 'var(--color-strong)');
    } else {
      updateMeter(100, 'Muito Forte', 'var(--color-ultra)');
    }
  }

  function updateMeter(percent, text, color) {
    strengthBar.style.width = `${percent}%`;
    strengthBar.style.backgroundColor = color || 'transparent';
    strengthText.textContent = text;
    strengthText.style.color = color || 'var(--text-muted)';
  }

  // Função de cópia com suporte a APIs modernas
  copyBtn.addEventListener('click', async () => {
    if (!display.value) return;

    try {
      await navigator.clipboard.writeText(display.value);
      copyText.textContent = 'Copiado!';
      
      setTimeout(() => {
        copyText.textContent = 'Copiar';
      }, 2000);
    } catch (err) {
      console.error('Erro ao copiar: ', err);
    }
  });

  // Re-gera a senha ao alternar qualquer checkbox
  Object.values(options).forEach(checkbox => {
    checkbox.addEventListener('change', generatePassword);
  });

  generateBtn.addEventListener('click', generatePassword);

  // Inicialização
  generatePassword();
});