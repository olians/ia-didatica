# IA Didática

Plataforma brasileira de educação em inteligência artificial. MVP estático sem dependências externas.

## Desenvolvimento

Execute `python -m http.server 8000 --directory site` e abra http://localhost:8000.

## Cloudflare Pages

Conecte o repositório, selecione `main`, framework None, sem comando de build, diretório de saída `site`. O arquivo `_headers` define cabeçalhos de segurança; valide-os após publicar.

## Organização

Mantenha `main` estável e use branches `feature/...` para novas funcionalidades. Biblioteca com 12 prompts, filtros, busca e cópia. Não há APIs pagas, credenciais ou coleta de dados. A revisão inicial não substitui testes no navegador e auditoria após implantação.
