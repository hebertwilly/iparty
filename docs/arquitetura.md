# Arquitetura do IParty

O cliente React/Vite usa Firebase Authentication e o Cloud Firestore no plano Spark. O catálogo consulta `companies` e `products`. As escritas empresariais usam a identidade autenticada, transações ou lotes do Firestore e regras de propriedade. Cloudinary recebe uploads de mídia, ViaCEP auxilia o cadastro de endereço e o carrinho local prepara uma conversa por empresa no WhatsApp.

Veja a [arquitetura de segurança](arquitetura-seguranca.md), a [modelagem](modelagem-banco.md) e a [sprint de correção](sprint-correcao-seguranca-firestore.md).
