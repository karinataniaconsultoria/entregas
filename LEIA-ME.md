# Entregas para clientes

Página em que a cliente vê o que ficou pronto, aprova ou pede ajustes.

- `docs/`: o que vai para a internet (GitHub Pages). `pagina.js` e `pagina.css` servem a todos; cada cliente tem uma pasta com `index.html` (cores) e `entregas.js` (lista de entregas).
- `apps-script/Codigo.gs` (fora do git): grava a resposta na planilha da cliente e avisa por e-mail.
- `atualizar.py`: traz a versão atual do benchmark e refaz as miniaturas. Depois, commit e push.
- `testar.py`: testa com envio simulado, sem gravar na planilha.

Entrega nova: incluir em `entregas.js` e em `CLIENTES` no `Codigo.gs` (Gerenciar implantações > editar > Nova versão).
Entrega refeita: aumentar `versao` em `entregas.js`.
