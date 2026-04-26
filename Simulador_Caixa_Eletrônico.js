// Módulos do NODE
const inquirer = require('inquirer')
const chalk = require('chalk')
const fs = require('fs')

console.log(chalk.greenBright('Bem vindo ao banco Node!\n'))

operation()
// Menu de operações
function operation() {

    inquirer.prompt([
        {
            type: 'list',
            name: 'action',
            message: 'Escolha uma opção: ',
            choices: ['Criar Conta', 'Consultar Saldo', 'Depositar', 'Sacar', 'Sair']            
        }
    ])
    .then((answer) => {
        const action = answer['action']

        if(action === 'Criar Conta'){
            createAccount()
        } 

        else if(action === 'Consultar Saldo'){            
            getAccountBalance()
        }

        else if(action === 'Depositar'){
            deposit()
        } 

        else if(action === 'Sacar'){
            withdraw()
        }

        else if(action === 'Sair'){
            console.log(chalk.yellowBright('Volte sempre!'))
            process.exit
        }
    })
    .catch((err) => console.log(err))
}
// Cria a conta
function createAccount (){
    console.log(chalk.greenBright('Insira as informações da conta: '))
    buildAccount()
}
// Insere os dados da conta
function buildAccount(){
    inquirer.prompt([{
        name: 'accountName',
        message: 'Digite o nome da conta:'
    }])
    .then((answer) => {
        const accountName = answer['accountName']
        console.info(accountName)
// Cria a pasta 'accounts' caso ela não exista.
        if(!fs.existsSync('accounts')) {
            fs.mkdirSync('accounts')
        }
// Erro caso já exista uma conta com o nome escolhido.
        if(fs.existsSync(`accounts/${accountName}.json`)) {
            console.log(chalk.redBright('Já existe uma conta com esse nome!'))           
            buildAccount()
            return
        }
// Cria a conta do usuário, no formato JSON, com o nome escolhido e saldo 0.
        fs.writeFileSync(
            `accounts/${accountName}.json`,
             '{"balance": 0}',
              function(err) {
                console.log(err)
            })

        console.log(chalk.greenBright('Conta criada com sucesso!'))
        operation()

    }).catch((err) => console.log(err))    
}

// Verifica se a conta escolhida pelo usuário existe
function checkAccount(accountName) {

    if (!fs.existsSync(`accounts/${accountName}.json`)) {
        console.log(chalk.redBright('Consta inexistente! Tente novamente.'))
        return false
    }
    return true
}

// Pega a conta do usuário
function getAccount(accountName) {
    const accountJSON = fs.readFileSync(
        `accounts/${accountName}.json`,
         {enconding: 'utf-8', flag: 'r'})

    return JSON.parse(accountJSON)
}

// Deposita um valor na conta do usuário
function deposit() {
    inquirer.prompt([{
        name: 'accountName',
        message: 'Informe o nome da conta:'
    }])
    .then((answer) => {
        const accountName = answer['accountName']

        if (!checkAccount(accountName)) {
            return deposit()
        }
        inquirer.prompt([{
            name: 'amount',
            message: 'Informe o valor do depósito:R$'
        }])
        .then((answer) => {
            const amount = answer['amount']
            addAmount(accountName,amount)
            
            operation()
        })
        .catch((err) => console.log(err))
    })
    .catch((err) => console.log(err))
}

// Realiza o depósito na conta do usuário
function addAmount (accountName,amount){
    const accountData = getAccount(accountName)

    if (!amount) {
        console.log(chalk.redBright('Ocorreu um erro, tente novamente mais tarde.'))
        return deposit()
    }
// Transforma a string em float e soma o valor depositado ao saldo já existente na conta
    accountData.balance = parseFloat(amount) + parseFloat(accountData.balance)
// Transforma o arquivo JSON em string
    fs.writeFileSync(
        `accounts/${accountName}.json`, 
        JSON.stringify(accountData), 
        function (err) {
            console.log(err)
        }
    )   

    console.log(chalk.greenBright(`Depósito de R$${amount} feito com sucesso!`))
}

// Consulta o saldo na conta do usuário
function getAccountBalance() {
    inquirer.prompt([{
        name: 'accountName',
        message: 'Informe o nome da conta:'
    }])
    .then((answer) => {
        const accountName = answer['accountName']
        if (!checkAccount(accountName)) {
            return getAccountBalance()
        }

        const accountData = getAccount(accountName)

        console.log(chalk.greenBright(`Saldo: R$${accountData.balance}`))

        operation()
    })
    .catch((err) => console.log(err))
}
// Realiza o saque na conta do usuário
function withdraw() {
    inquirer.prompt([{
        name: 'accountName',
        message: 'Informe o nome da conta:'
    }])
    .then((answer) => {
        const accountName = answer['accountName']

        if (!checkAccount(accountName)) {
            return withdraw()
        }

        inquirer.prompt([{
            name: 'amount',
            message: 'Informe o valor:R$'
        }])
        .then((answer) => {
            const amount = answer['amount']
            
            removeAmount(accountName, amount)
        })
        .catch((err) => console.log(err))
    })
    .catch((err) => console.log(err))

}
// Lógica do saque
function removeAmount(accountName, amount) {
    const accountData = getAccount(accountName)

    if (!amount) {
        console.log(chalk.redBright('Ocorreu um erro! Tente novamente.'))
        return withdraw()
    }

    if (accountData.balance < amount) {
        console.log(chalk.redBright('Valor indisponível!'))
    }

    accountData.balance = parseFloat(accountData.balance) - parseFloat(amount)

    fs.writeFileSync(
        `accounts/${accountName}.json`,
         JSON.stringify(accountData),
         function (err) {
            console.log(err)
         }
    )

    console.log(chalk.greenBright(`Saque de R$${amount} realizado com sucesso!`))

    operation()
}

