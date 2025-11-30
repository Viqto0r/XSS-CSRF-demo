// XSS Демонстрация
const sendMessage = () => {
  const input = document.getElementById('message-input')
  const messages = document.getElementById('chat-messages')

  if (input.value.trim()) {
    messages.innerHTML += `<div class="message">Пользователь: ${input.value}</div>`
    input.value = ''
    messages.scrollTop = messages.scrollHeight
  }
}

const sendSafeMessage = () => {
  const input = document.getElementById('safe-message-input')
  const messages = document.getElementById('safe-chat-messages')

  if (input.value.trim()) {
    const safeMessage = escapeHTML(input.value)
    messages.innerHTML += `<div class="message">Пользователь: ${safeMessage}</div>`
    input.value = ''
    messages.scrollTop = messages.scrollHeight
  }
}

const escapeHTML = (str) => {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

// CSRF Демонстрация

let validCSRFToken = ''

const generateCSRFToken = () => {
  return 'csrf_' + Math.random().toString(36).slice(2, 11) + '_' + Date.now()
}

const initCSRFToken = () => {
  validCSRFToken = generateCSRFToken()
  document.getElementById('csrf-token').value = validCSRFToken
  console.log('Сгенерирован CSRF токен:', validCSRFToken)
}

// Уязвимая форма (без защиты)
const handleTransfer = (e) => {
  e.preventDefault()
  const amount = document.getElementById('amount').value
  const recipient = document.getElementById('recipient').value

  if (amount && recipient) {
    console.log('Отправка запроса на сервер (уязвимая форма):', {
      amount,
      recipient,
    })

    const balance = document.getElementById('balance')
    const currentBalance = parseInt(balance.textContent)
    const transferAmount = parseInt(amount)

    if (transferAmount > 0 && transferAmount <= currentBalance) {
      setTimeout(() => {
        balance.textContent = currentBalance - transferAmount
        alert(
          `Перевод ${amount} руб. пользователю ${recipient} выполнен!\n\nСервер принял запрос без проверки CSRF токена`
        )
        e.target.reset()
      }, 500)
    } else {
      alert('Неверная сумма перевода!')
    }
  }
}

// Защищенная форма (с токеном)
const handleSecureTransfer = (e) => {
  e.preventDefault()
  const amount = document.getElementById('secure-amount').value
  const recipient = document.getElementById('secure-recipient').value
  const csrfToken = document.getElementById('csrf-token').value

  if (amount && recipient) {
    console.log('Отправка запроса на сервер (защищенная форма):', {
      amount,
      recipient,
      csrfToken,
    })

    setTimeout(() => {
      console.log(csrfToken)

      if (!csrfToken || csrfToken !== validCSRFToken) {
        alert(
          'Ошибка безопасности: Неверный CSRF токен!\n\nСервер отклонил запрос из-за невалидного токена'
        )
        return
      }

      const balance = document.getElementById('secure-balance')
      const currentBalance = parseInt(balance.textContent)
      const transferAmount = parseInt(amount)

      if (transferAmount > 0 && transferAmount <= currentBalance) {
        balance.textContent = currentBalance - transferAmount
        alert(
          `Защищенный перевод ${amount} руб. пользователю ${recipient} выполнен!\n\nСервер проверил CSRF токен и принял запрос`
        )
        e.target.reset()
      } else {
        alert('Неверная сумма перевода!')
      }
    }, 500)
  }
}

// CSRF Атака на уязвимую форму
const simulateCSRFAttack = () => {
  alert('Вредоносный сайт выполняет CSRF атаку на уязвимую форму...')

  console.log('CSRF атака: автоматическая отправка формы с вредоносного сайта')

  setTimeout(() => {
    const balance = document.getElementById('balance')
    const currentBalance = parseInt(balance.textContent)

    if (currentBalance >= 500) {
      balance.textContent = currentBalance - 500
      alert(
        'CSRF атака успешна! 500 руб. переведены хакеру.\n\nУязвимость: сервер принял запрос без проверки CSRF токена'
      )
    } else {
      alert('Недостаточно средств для CSRF атаки!')
    }
  }, 500)
}

// CSRF Атака на защищенную форму
const simulateSecureCSRFAttack = () => {
  alert('Вредоносный сайт пытается выполнить CSRF атаку на защищенную форму...')

  console.log('Вредоносный сайт создает скрытую форму для CSRF атаки...')

  setTimeout(() => {
    const fakeToken = 'hacker_fake_token_123'

    console.log('CSRF атака: отправка запроса с токеном:', fakeToken)
    console.log('Валидный токен на сервере:', validCSRFToken)

    // Проверка на сервере (имитация)
    if (fakeToken !== validCSRFToken) {
      alert(
        'CSRF атака заблокирована!\n\nСервер получил запрос с токеном: ' +
          fakeToken +
          '\nНо ожидал токен: ' +
          validCSRFToken.slice(0, 10) +
          '...' +
          '\n\nЗапрос отклонен из-за несовпадения CSRF токенов'
      )
    }
  }, 500)
}

const openTab = (event, tabName) => {
  const tabcontent = document.querySelectorAll('.tabcontent')
  tabcontent.forEach((tab) => tab.classList.remove('active'))

  const tablinks = document.querySelectorAll('.tablinks')
  tablinks.forEach((tab) => tab.classList.remove('active'))

  document.getElementById(tabName).classList.add('active')
  event.currentTarget.classList.add('active')
}

const init = () => {
  const tablinks = document.querySelectorAll('.tablinks')
  tablinks.forEach((tab) => {
    tab.addEventListener('click', (e) => {
      openTab(e, tab.dataset.tab)
    })
  })

  const vulnerableChat = document.getElementById('chat-messages')
  const safeChat = document.getElementById('safe-chat-messages')

  vulnerableChat.innerHTML = `
        <div class="message">Система: Добро пожаловать в уязвимый чат!</div>
        <div class="message">Пользователь: Привет!</div>
    `

  safeChat.innerHTML = `
        <div class="message">Система: Добро пожаловать в защищенный чат!</div>
        <div class="message">Пользователь: Привет!</div>
    `

  initCSRFToken()

  document.getElementById('send-message').addEventListener('click', sendMessage)
  document
    .getElementById('send-safe-message')
    .addEventListener('click', sendSafeMessage)
  document
    .getElementById('transfer-form')
    .addEventListener('submit', handleTransfer)
  document
    .getElementById('secure-transfer-form')
    .addEventListener('submit', handleSecureTransfer)
  document
    .getElementById('csrf-attack')
    .addEventListener('click', simulateCSRFAttack)
  document
    .getElementById('secure-csrf-attack')
    .addEventListener('click', simulateSecureCSRFAttack)

  document.getElementById('message-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage()
  })

  document
    .getElementById('safe-message-input')
    .addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendSafeMessage()
    })

  document.querySelector('.tablinks').click()
}

document.addEventListener('DOMContentLoaded', init)
