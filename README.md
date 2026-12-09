# Site pessoal de Paulo R. Lisboa de Almeida

Site 100% estático (HTML, CSS e JavaScript no navegador), publicado pelo GitHub Pages.
Não há servidor, banco de dados nem formulários.

## Como atualizar as publicações

Todas as publicações ficam em **`publications.bib`**, em BibTeX comum.
A home mostra as publicações marcadas como destaque; a página `publications.html` mostra todas, por ano.

### Adicionar uma publicação

1. Abra `publications.bib` aqui no GitHub e clique no lápis (Edit).
2. Cole a entrada BibTeX (por exemplo, a que o Google Scholar fornece em *Citar → BibTeX*) no topo da lista.
3. Confira estes campos, que são os que o site usa:

   | Campo | Para quê |
   |---|---|
   | `title` | título |
   | `author` | autores, separados por `and`. O site mostra `Sobrenome, I. I.` |
   | `journal` ou `booktitle` | revista ou evento |
   | `year` | ano (define a ordem e o agrupamento) |
   | `url` | link para a publicação (botão **Paper**) |
   | `pdf` | opcional: link direto para o PDF (botão **PDF**) |
   | `address`, `volume`, `number`, `pages` | opcionais, aparecem na linha do evento |

4. Para aparecer também na **home**, adicione a linha `selected = {true},` dentro da entrada.
   Sem nenhuma entrada marcada, a home mostra as 3 mais recentes.
5. Clique em **Commit changes**. Em cerca de um minuto o site atualiza.

Exemplo:

```bibtex
@article{almeida2025exemplo,
  title    = {Título do artigo},
  author   = {Almeida, P. R. L. and Fulano, F. de T.},
  journal  = {Nome da revista},
  year     = {2025},
  url      = {https://doi.org/...},
  selected = {true}
}
```

O botão **BibTeX** de cada publicação mostra a entrada e copia para a área de transferência
(a linha `selected` não aparece na cópia).

### Se a lista não aparecer

- Cada campo termina com vírgula, exceto o último (que também pode ter).
- As chaves `{ }` precisam fechar. Um `}` esquecido pode esconder as entradas seguintes.
- Abra `publications.bib` no navegador para conferir o texto.

## Ver as mudanças antes de publicar

Abrir `index.html` com duplo clique **não** carrega as publicações, porque o navegador bloqueia a leitura
de arquivos locais. Para testar no seu computador, rode na pasta do site:

```
python3 -m http.server 8000
```

e abra http://localhost:8000.

## Estrutura

- `index.html`: página inicial
- `publications.html` e `publications.bib`: publicações
- `dynseframework.html`, `pklotConceptDrift.html`, `driftDatasets.html`: projetos (URLs do site antigo preservadas)
- `deep_learning/`: slides das aulas
- `teaching/`, `wiki/`: ensino e wiki de programação
- `assets/`: CSS, scripts e imagens (nada é carregado de fora do site)
