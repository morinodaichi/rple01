<?php
// Etapa 1: Carregar o bootstrap.
// Isso carrega o .env, inicia a sessão (session_start()) e se prepara para o DB.
require_once 'core/bootstrap.php';

// Etapa 2: Guarda de Autenticação (Authentication Guard)
// Se o usuário JÁ ESTIVER logado (sessão PHP existe), redireciona para o dashboard.
if (isset($_SESSION['user_id'])) {
    header('Location: home.php');
    exit;
}

// Etapa 3: Carregar variáveis do .env para o Firebase
// Usamos getenv() pois o bootstrap.php já carregou o .env
$firebaseConfig = [
    'apiKey' => getenv('FIREBASE_API_KEY'),
    'authDomain' => getenv('FIREBASE_AUTH_DOMAIN'),
    'projectId' => getenv('FIREBASE_PROJECT_ID'),
    'storageBucket' => getenv('FIREBASE_STORAGE_BUCKET'),
    'messagingSenderId' => getenv('FIREBASE_MESSAGING_SENDER_ID'),
    'appId' => getenv('FIREBASE_APP_ID'),
];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login | Versalles RP</title>
    
    <link rel="stylesheet" href="assets/css/style.css">
    
    <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js" defer></script>
    <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js" defer></script>
    
    <script src="assets/js/firebase-auth.js" defer></script>
</head>
<body>

    <div class="login-container">
        
        <header class="login-header">
            <h1 class="login-title">VERSALLES RP</h1>
            <h2 class="login-subtitle">Recursos de Players: Crie fichas, personagens e gerencie campanhas icônicas.</h2>
        </header>

        <main class="login-main">
            <p class="login-notice">Faça login com sua conta Versalles padrão.</p>
            
            <button id="google-login-btn" class="login-button">
                <span class="button-icon"></span> Entrar com Google
            </button>
            
            <div id="login-status-message" class="login-status-message" style="display:none;"></div>
        </main>

    </div> <script>
        // Passa a configuração do PHP para o JS
        const firebaseConfig = <?php echo json_encode($firebaseConfig); ?>;
        
        // Inicializa o Firebase
        firebase.initializeApp(firebaseConfig);
    </script>

</body>
</html>