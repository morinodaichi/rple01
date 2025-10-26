/*
 * Versalles RP - Lógica de Autenticação Firebase (Frontend)
 * * Este script é carregado APENAS no 'index.php'.
 * * Ele lida com o clique no botão de login, o popup do Google,
 * e a comunicação com o backend 'api/auth_login.php'.
 */

// Espera o DOM (a página HTML) estar completamente carregado
document.addEventListener('DOMContentLoaded', () => {

    // 1. Verifica se os SDKs do Firebase foram carregados
    if (typeof firebase === 'undefined' || typeof firebase.auth === 'undefined') {
        console.error("Firebase SDK não foi carregado. Verifique os scripts no index.php.");
        // Mostra um erro para o usuário
        const status = document.getElementById('login-status-message');
        if (status) {
            status.textContent = "Erro crítico ao carregar a autenticação. Recarregue a página.";
            status.style.display = 'block';
        }
        return;
    }

    // 2. Seleciona os elementos da página de login
    const loginButton = document.getElementById('google-login-btn');
    const statusMessage = document.getElementById('login-status-message');

    // Função helper para mostrar erros
    const showLoginError = (message) => {
        statusMessage.textContent = message;
        statusMessage.style.display = 'block';
        loginButton.disabled = false; // Reabilita o botão
    };

    // 3. Adiciona o Evento de Clique ao botão
    loginButton.addEventListener('click', () => {

        // 3a. Inicia o processo de login
        loginButton.disabled = true;
        statusMessage.textContent = 'Abrindo autenticação...';
        statusMessage.style.display = 'block';

        // 3b. Define o provedor (Google)
        const provider = new firebase.auth.GoogleAuthProvider();

        // 3c. Inicia o Popup de Login
        firebase.auth().signInWithPopup(provider)
            .then((result) => {
                // 4. SUCESSO NO FIREBASE (Usuário logou no Google)
                statusMessage.textContent = 'Verificando sua conta...';
                
                // 4a. Pega o ID Token (O "Passaporte" do usuário)
                return result.user.getIdToken();
            })
            .then((idToken) => {
                // 5. Envia o Token para o NOSSO BACKEND PHP
                // (Este é o "fetch" que chama 'api/auth_login.php')
                
                return fetch('api/auth_login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    // Envia o token dentro de um objeto JSON
                    body: JSON.stringify({ idToken: idToken })
                });
            })
            .then((response) => {
                // 6. Recebe a Resposta do NOSSO BACKEND PHP

                // Se a resposta não for 200 (OK), trata como erro.
                // (Ex: 401 Token Inválido, 500 Erro de DB)
                if (!response.ok) {
                    // Tenta ler a mensagem de erro do nosso backend
                    return response.json().then(errData => {
                        throw new Error(errData.message || 'Erro do servidor.');
                    });
                }
                
                // Se for 200 (OK), lê o JSON
                return response.json();
            })
            .then((data) => {
                // 7. Processa o JSON do Backend PHP

                if (data.status === 'success') {
                    // SUCESSO TOTAL!
                    statusMessage.textContent = 'Login bem-sucedido! Redirecionando...';
                    
                    // Redireciona para o Dashboard
                    window.location.href = 'home.php';
                } else {
                    // O backend retornou 200, mas com status de erro (lógica estranha)
                    throw new Error(data.message || 'Resposta inesperada do servidor.');
                }
            })
            .catch((error) => {
                // 8. CATCH GERAL (Pega qualquer erro no processo)
                console.error('Erro no processo de login:', error);

                // Trata erros específicos do Firebase
                if (error.code === 'auth/popup-closed-by-user') {
                    showLoginError('Login cancelado.');
                } else {
                    // Mostra outros erros (de rede, do backend, etc.)
                    showLoginError(error.message || 'Ocorreu um erro. Tente novamente.');
                }
            });
    });

});