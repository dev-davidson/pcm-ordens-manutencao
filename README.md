# PCM 4.0 — Dashboard e Ajuste de Ordens de Manutenção

Sistema web para o PCM (Planejamento e Controle da Manutenção): métricas de manutenção, dashboard com gráficos e ajuste de ordens de manutenção (OM) com transcrição dos apontamentos do técnico.

## Como usar

Abra o `index.html` no navegador (ou acesse a versão publicada no GitHub Pages).

1. Edite a OM e transcreva nome, chapa, data/hora de início e término, HH realizada e observações do técnico.
2. Clique em salvar e depois em imprimir para gerar o PDF de arquivo em duas páginas.
3. O PDF apresenta na página 1 a via de campo e na página 2 os apontamentos transcritos pelo PCM.
4. Ao alterar o status para Concluída ou Encerrada, o sistema exige técnico, chapa, início, término e HH realizada maior que zero.
5. O sistema impede horário de término anterior ao início.

## Observações

- Os dados permanecem no armazenamento local do navegador (localStorage). Faça backup periódico das ordens.
- Login de demonstração para portfólio.
- Tecnologias: HTML, CSS, JavaScript, Bootstrap, Chart.js e jsPDF.

## Autor

Davidson Oliveira — Programador de Manutenção (PCM), Ipatinga/MG.
GitHub: https://github.com/dev-davidson · LinkedIn: https://www.linkedin.com/in/davidson-desenvolvedor
