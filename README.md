# Diapasão

Plataforma de gestão de pessoas, recrutamento e operações da LMX Soluções Digitais.

## Arquitetura

- Interface estática no Netlify, com arquivos versionados por conteúdo, fontes locais, imagens responsivas e CSP com hash e `strict-dynamic`.
- API em Cloudflare Workers, banco relacional D1 e arquivos privados em R2.
- O proxy `/api/*` do Netlify encaminha as chamadas para a API. O servidor valida origem, sessão, empresa e permissões.
- Sessões de oito horas com tokens aleatórios armazenados como hash no banco. A aplicação usa cookie HttpOnly e token de sessão por aba para compatibilidade com proxies.
- Contas próprias e espaços de demonstração são separados. Cada entrada demonstrativa cria dados sintéticos isolados. Espaços de demonstração são removidos após 24 horas pela rotina agendada.
- O assistente faz classificação textual e busca local, com aprovação humana para ações. A voz usa reconhecimento e síntese `pt-BR` quando disponíveis no navegador. Os canais WhatsApp e Slack são simulações internas e não enviam mensagens a serviços externos.

## Desenvolvimento

Requer Node.js 24.

```bash
npm ci
npm test
npm run validate
npm run dev
```

Abra http://localhost:3000. O ambiente local usa SQLite e um armazenamento temporário em memória. Os arquivos locais não substituem o R2 de produção.

## Acesso de demonstração

Selecione um perfil na janela de acesso para preencher o e-mail e a senha demonstrativos. Clique em **Acessar ambiente**. A troca de perfil dentro de um espaço de demonstração preserva seus dados fictícios.

## Contas próprias

O administrador da plataforma pode criar empresas e vincular usuários à empresa selecionada. Administradores de empresa podem criar, ativar e desativar contas dentro do seu escopo. Perfis de contas próprias não podem ser trocados na interface. O menu da conta permite alterar a senha. Para associar um colaborador a uma conta, selecione a conta vinculada ao cadastrar o colaborador.

O primeiro administrador é inicializado uma única vez com `scripts/bootstrap.mjs`. Informe `BOOTSTRAP_EMAIL` e `BOOTSTRAP_PASSWORD` pelo ambiente protegido. O script gera SQL contendo apenas o hash da senha. Execute o SQL no D1 após as migrações. Nunca versione credenciais, hashes de inicialização ou arquivos locais de acesso.

## Publicação

O repositório não configura publicação automática. Para uma entrega controlada, valide os testes e publique a API e o frontend uma vez por versão.

1. Aplique em ordem os arquivos de `drizzle/` em um D1 novo. Registre as migrações já aplicadas antes de atualizar um banco existente.
2. Crie o bucket R2 privado e configure os bindings descritos em `infra/cloudflare-worker.json`. Ajuste o ID do D1 e os nomes para o ambiente de destino.
3. Execute `npm run build` e publique `dist-worker/worker.mjs` como módulo do Worker. Configure um cron diário para limpeza e execução das regras de prazo. O endpoint `/health` confirma a presença dos bindings.
4. Ajuste o destino do proxy em `netlify.toml` e publique a pasta `dist/` no Netlify. O arquivo `dist/_headers` contém a CSP gerada para o JavaScript daquela versão.

O CSP permite apenas scripts de inicialização com hash confiável e seus módulos carregados dinamicamente. A marca Netlify não deve ser injetada por scripts de terceiros. Configurações de interface do provedor, quando presentes, devem ser revisadas no próprio painel.

## Verificação

Os testes cobrem autenticação, isolamento entre espaços e empresas, autorização, propostas, admissão, desligamento, automações, assistente, anexos e alteração de senha. A integração real com Slack, WhatsApp e provedores externos de IA requer configuração e credenciais específicas.
