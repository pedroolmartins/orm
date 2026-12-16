# Gerenciar textos e imagens do site

Os textos e imagens do site ficam em `content/site.json`. Eles são editados pelo
**Pages CMS** (https://app.pagescms.org), um painel gratuito e open source que salva
as alterações direto neste repositório do GitHub. O GitHub Pages publica sozinho
em 1 ou 2 minutos.

## Configurar (uma vez só)

1. Acesse https://app.pagescms.org e entre com a conta do GitHub.
2. Autorize o app **Pages CMS** só neste repositório (`orm`).
3. Abra o repositório no painel. O menu "Conteúdo do site" já aparece, porque
   ele lê o arquivo `.pages.yml`.

Para dar acesso a outra pessoa (por exemplo, o João): no painel, abra o projeto,
vá em **Collaborators → Invite collaborator** e digite o e-mail dela. Ela recebe um
link por e-mail e entra com esse mesmo endereço, sem precisar de conta no GitHub.
Assim ela consegue editar só os conteúdos e imagens deste painel, não o código.
Para tirar o acesso, remova a pessoa na mesma tela.
(Também dá para adicioná-la como colaboradora do repositório no GitHub, mas aí ela
consegue mexer no código inteiro.)

## Como editar

- `**texto**` destaca o trecho (em vermelho ou em negrito, conforme o lugar).
- Apertar Enter num campo de texto longo vira uma quebra de linha.
- Imagens: envie arquivos `.webp` (ou `jpg`/`png`) de até 1 MB. Eles vão para a pasta `img/`.
  Para fotos grandes, converta antes com `npm run compress` (ou num site como squoosh.app).
- Depoimentos, fotos de resultados, pilares, diferenciais e cartões são listas:
  dá para adicionar, remover e reordenar os itens.

## Por que é seguro

- O site continua 100% estático. Não existe página de admin, banco de dados nem
  senha guardada no site ou no repositório.
- Só quem tem acesso ao repositório consegue editar, e cada alteração vira um commit
  no histórico do GitHub. Dá para ver quem mudou o quê e desfazer qualquer alteração.
- O conteúdo nunca é inserido como HTML (`js/cms.js` usa só `textContent`). Links
  precisam começar com `https://`, e imagens só podem vir da pasta `/img`.

## Para quem mexe no código

- `js/cms.js` lê o JSON e preenche os elementos marcados com `data-cms="secao.campo"`.
  Os atributos aceitos estão explicados no topo do arquivo.
- O texto que está no `index.html` serve de reserva (SEO e falha de rede). Ao mudar a
  estrutura, mantenha esse texto parecido com o do JSON.
- Para criar um campo novo: adicione no `content/site.json`, no `.pages.yml` e marque
  o elemento no HTML com `data-cms`.
- Para testar localmente, rode `python -m http.server` (ou outro servidor). Abrir o
  arquivo direto pelo navegador (`file://`) não carrega o JSON.
