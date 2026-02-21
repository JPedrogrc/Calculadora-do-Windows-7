const display = document.querySelector('.display');
let currentInput = '0';
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;
let memoryValue = 0;

function updateDisplay() {
    display.value = currentInput;
}

function calculate(first, second, op) {
    switch (op) {
        case '+': return first + second;
        case '-': return first - second;
        case '*': return first * second;
        case '/': return second === 0 ? 'Erro' : first / second;
        default: return second;
    }
}

const specialOperations = {
    '±': (val) => val * -1,
    '√': (val) => Math.sqrt(val),
    '%': (val) => (firstOperand !== null) ? (firstOperand * val) / 100 : 0,
    '1/x': (val) => 1 / val,
    '←': (val) => val.toString().length > 1 ? val.toString().slice(0, -1) : '0',
    'CE': () => '0'
};

const buttonsGrid = document.querySelector('.buttons__grid');

buttonsGrid.addEventListener('click', (event) => {
    const target = event.target;
    if (target.tagName !== 'BUTTON') return;
    const value = target.innerText;

    // --- CORREÇÃO DO BOTÃO 0 E NÚMEROS ---
    // Verificamos se é um número (0-9) ou a vírgula
    if (!isNaN(value) || value === ',') {
        if (value === ',') {
            if (!currentInput.includes(',')) currentInput += ',';
        } else {
            if (waitingForSecondOperand) {
                currentInput = value;
                waitingForSecondOperand = false;
            } else {
                currentInput = currentInput === '0' ? value : currentInput + value;
            }
        }
        updateDisplay();
        return;
    }

    // 2. Operadores Binários
    if (target.classList.contains('btn__op') && ['+', '-', '*', '/'].includes(value)) {
        const inputValue = parseFloat(currentInput.replace(',', '.'));
        if (operator && waitingForSecondOperand) {
            operator = value;
            return;
        }
        if (firstOperand === null) {
            firstOperand = inputValue;
        } else if (operator) {
            const result = calculate(firstOperand, inputValue, operator);
            currentInput = String(parseFloat(result.toFixed(10))).replace('.', ',');
            firstOperand = result;
        }
        waitingForSecondOperand = true;
        operator = value;
        updateDisplay();
        return;
    }

    // 3. Funções Especiais
    if (specialOperations[value]) {
        let num = parseFloat(currentInput.replace(',', '.'));
        if (value === 'CE') {
            currentInput = '0';
        } else if (value === '←') {
            currentInput = specialOperations['←'](currentInput);
        } else {
            let result = specialOperations[value](num);
            currentInput = String(parseFloat(result.toFixed(10))).replace('.', ',');
        }
        updateDisplay();
        return;
    }

    // 4. Igual
    if (target.classList.contains('btn__equal') || value === '=') {
        if (!operator) return;
        const inputValue = parseFloat(currentInput.replace(',', '.'));
        const result = calculate(firstOperand, inputValue, operator);
        currentInput = String(parseFloat(result.toFixed(10))).replace('.', ',');
        firstOperand = null;
        operator = null;
        waitingForSecondOperand = false;
        updateDisplay();
        return;
    }

    // 5. Limpar Tudo
    if (value === 'C') {
        currentInput = '0';
        firstOperand = null;
        operator = null;
        waitingForSecondOperand = false;
        updateDisplay();
        return;
    }

    // 6. Memória
    if (['MC', 'MR', 'MS', 'M+', 'M-'].includes(value)) {
        handleMemory(value);
    }
});

function handleMemory(op) {
    const currentVal = parseFloat(currentInput.replace(',', '.'));
    switch (op) {
        case 'MC': memoryValue = 0; break;
        case 'MR': currentInput = String(memoryValue).replace('.', ','); updateDisplay(); break;
        case 'MS': memoryValue = currentVal; waitingForSecondOperand = true; break;
        case 'M+': memoryValue += currentVal; waitingForSecondOperand = true; break;
        case 'M-': memoryValue -= currentVal; waitingForSecondOperand = true; break;
    }
}