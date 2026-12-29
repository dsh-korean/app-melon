# Melon

Consulte paradas da Melon, músicas, álbuns, artistas e playlists diretamente em uma conversa do DeepSeek Harness pelo servidor MCP da Melon da Kakao Entertainment (beta), sem chave ou login na Melon.

Não é um plugin oficial da Melon ou DeepSeek.

## Como usar

1. Ative **Melon** na tela de plugins do DSH.
2. Pergunte naturalmente no chat ou digite `/melon` e pressione Espaço ou Tab para abrir `/melon:` (`chart`, `search`, `info`, `artist`, `new`, `genre`, `playlist`, `plays`, `play`, `ask`). Enviar `/melon` sozinho mostra o top 10 em tempo real.
3. Consultas com resultado salvam arquivos `.md`, `.csv` e `.txt` em `멜론/` dentro da sua pasta de trabalho.

## Limitações

- **Quantidade e tamanho**: Até 30 músicas por chamada de parada, 100 resultados por página de busca e até 200 IDs para detalhes e links ([referência](endpoints.md)).
- **Limites de chamadas**: Sem limite publicado, mas cerca de 100 chamadas em poucos segundos são bloqueadas por um momento. O script faz no máximo 4 por vez e, se for bloqueado, espera e tenta de novo.
- **Login e permissões**: Consultas somente leitura sem login; recursos de conta pessoal não estão disponíveis.
- **Atualização dos dados**: TOP100 em tempo real por hora; diário e semanal conforme o ciclo da Melon.
- **Recursos sem suporte**: Paradas de álbuns, datas passadas, letras, reprodução direta no DSH e dados pessoais.
- **Status do serviço**: Servidor MCP em beta, sujeito a alterações sem aviso prévio.
- **Custo**: Gratuito; a reprodução completa na Melon pode exigir assinatura.
- **Privacidade e armazenamento**: Apenas termos e IDs são enviados à Melon; arquivos salvos permanecem em `멜론/`.
- **Região e idioma**: Serviço coreano focado em seu catálogo; artistas internacionais combinam melhor em inglês. Interface disponível em 9 idiomas.
- **Rede**: Requer acesso à internet para `https://mcp.melon.com/mcp`.
