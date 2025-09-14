class Calculator {
    constructor() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operator = null;
        this.waitingForNewNumber = false;
        this.history = '';
        
        this.currentDisplay = document.getElementById('current');
        this.historyDisplay = document.getElementById('history');
        
        this.initializeKeyboardSupport();
        this.updateDisplay();
        
        this.maxDigits = 15;
    }

    initializeKeyboardSupport() {
        document.addEventListener('keydown', (event) => {
            event.preventDefault();
            
            const key = event.key;
            
            if (/[0-9]/.test(key)) {
                this.appendNumber(key);
            } else if (['+', '-', '*', '/'].includes(key)) {
                this.operate(key);
            } else if (key === 'Enter' || key === '=') {
                this.calculate();
            } else if (key === 'Escape') {
                this.clearAll();
            } else if (key === 'Backspace') {
                this.deleteChar();
            } else if (key === '.' || key === ',') {
                this.appendDecimal();
            } else if (key === 'c' || key === 'C') {
                this.clearEntry();
            }
        });
    }

    formatNumber(num) {
        if (typeof num !== 'number' || !isFinite(num)) {
            return 'Ошибка';
        }

        if (Math.abs(num) >= 1e15 || (Math.abs(num) < 1e-10 && num !== 0)) {
            return num.toExponential(6);
        }

        const str = num.toString();
        if (str.length > this.maxDigits) {
            if (num % 1 === 0) {
                return num.toExponential(6);
            } else {
                const decimalPlaces = Math.max(0, this.maxDigits - Math.floor(Math.log10(Math.abs(num))) - 1);
                return parseFloat(num.toFixed(decimalPlaces)).toString();
            }
        }

        if (num % 1 === 0 && Math.abs(num) < 1e15) {
            return num.toString();
        }

        return num.toString();
    }

    validateNumber(str) {
        const num = parseFloat(str);
        if (!isFinite(num)) {
            throw new Error('Недопустимое число');
        }
        return num;
    }

    appendNumber(digit) {
        try {
            if (this.waitingForNewNumber) {
                this.currentValue = digit;
                this.waitingForNewNumber = false;
            } else {
                if (this.currentValue === '0' && digit !== '0') {
                    this.currentValue = digit;
                } else if (this.currentValue !== '0') {
                    if (this.currentValue.replace(/[^0-9]/g, '').length >= this.maxDigits) {
                        this.showError('Превышен лимит цифр');
                        return;
                    }
                    this.currentValue += digit;
                }
            }
            this.updateDisplay();
        } catch (error) {
            this.showError(error.message);
        }
    }

    appendDecimal() {
        try {
            if (this.waitingForNewNumber) {
                this.currentValue = '0.';
                this.waitingForNewNumber = false;
            } else if (this.currentValue.indexOf('.') === -1) {
                this.currentValue += '.';
            }
            this.updateDisplay();
        } catch (error) {
            this.showError(error.message);
        }
    }

    deleteChar() {
        try {
            if (this.currentValue.length > 1) {
                this.currentValue = this.currentValue.slice(0, -1);
            } else {
                this.currentValue = '0';
            }
            this.updateDisplay();
        } catch (error) {
            this.showError(error.message);
        }
    }

    clearAll() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operator = null;
        this.waitingForNewNumber = false;
        this.history = '';
        this.updateDisplay();
    }

    clearEntry() {
        this.currentValue = '0';
        this.updateDisplay();
    }

    operate(nextOperator) {
        try {
            const current = this.validateNumber(this.currentValue);
            
            if (this.previousValue === null) {
                this.previousValue = current;
            } else if (this.operator) {
                const result = this.performCalculation();
                this.currentValue = this.formatNumber(result);
                this.previousValue = result;
            }

            this.waitingForNewNumber = true;
            this.operator = nextOperator;
            
            const operatorSymbol = this.getOperatorSymbol(nextOperator);
            this.history = `${this.formatNumber(this.previousValue)} ${operatorSymbol}`;
            this.updateDisplay();
        } catch (error) {
            this.showError(error.message);
        }
    }

    calculate() {
        try {
            if (this.operator && this.previousValue !== null) {
                const current = this.validateNumber(this.currentValue);
                const result = this.performCalculation();
                
                const operatorSymbol = this.getOperatorSymbol(this.operator);
                this.history = `${this.formatNumber(this.previousValue)} ${operatorSymbol} ${this.formatNumber(current)} =`;
                
                this.currentValue = this.formatNumber(result);
                this.previousValue = null;
                this.operator = null;
                this.waitingForNewNumber = true;
                
                this.updateDisplay();
            }
        } catch (error) {
            this.showError(error.message);
        }
    }

    performCalculation() {
        const current = this.validateNumber(this.currentValue);
        
        if (this.previousValue === null) {
            throw new Error('Недостаточно операндов');
        }

        let result;
        
        switch (this.operator) {
            case '+':
                result = this.previousValue + current;
                break;
            case '-':
                result = this.previousValue - current;
                break;
            case '*':
                result = this.previousValue * current;
                break;
            case '/':
                if (current === 0) {
                    throw new Error('Деление на ноль');
                }
                result = this.previousValue / current;
                break;
            default:
                throw new Error('Неизвестная операция');
        }

        if (!isFinite(result)) {
            throw new Error('Результат вне допустимого диапазона');
        }

        return result;
    }

    getOperatorSymbol(operator) {
        const symbols = {
            '+': '+',
            '-': '-',
            '*': '×',
            '/': '/'
        };
        return symbols[operator] || operator;
    }

    updateDisplay() {
        try {
            this.currentDisplay.textContent = this.currentValue;
            this.historyDisplay.textContent = this.history;
            
            this.currentDisplay.classList.remove('error');
        } catch (error) {
            this.showError('Ошибка отображения');
        }
    }

    showError(message) {
        console.error('Calculator Error:', message);
        this.currentValue = 'Ошибка';
        this.history = message;
        this.previousValue = null;
        this.operator = null;
        this.waitingForNewNumber = true;
        
        this.updateDisplay();
        this.currentDisplay.classList.add('error');
        
        setTimeout(() => {
            if (this.currentValue === 'Ошибка') {
                this.clearAll();
            }
        }, 2000);
    }
}

const calculator = new Calculator();

function appendNumber(digit) {
    calculator.appendNumber(digit);
}

function appendDecimal() {
    calculator.appendDecimal();
}

function deleteChar() {
    calculator.deleteChar();
}

function clearAll() {
    calculator.clearAll();
}

function clearEntry() {
    calculator.clearEntry();
}

function operate(operator) {
    calculator.operate(operator);
}

function calculate() {
    calculator.calculate();
}

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    if (calculator) {
        calculator.showError('Системная ошибка');
    }
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    if (calculator) {
        calculator.showError('Ошибка выполнения');
    }
});