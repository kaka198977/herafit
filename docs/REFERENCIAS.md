# Referências — HeraFit

Fontes técnicas, nutricionais e de imagens utilizadas no projeto.

---

## 1. Fórmulas e conceitos

| Tema | Referência |
| --- | --- |
| Gasto energético de repouso (TMB) | Mifflin, M. D.; St Jeor, S. T.; Hill, L. A.; Scott, B. J.; Daugherty, S. A.; Koh, Y. O. *A new predictive equation for resting energy expenditure in healthy individuals*. **American Journal of Clinical Nutrition**, v. 51, n. 2, p. 241–247, 1990. |
| Estimativa de 1RM | Epley, B. *Poundage Chart*. Boyd Epley Workout, 1985. |
| Fator de atividade física | Valores usuais de 1,2 (sedentário) a 1,9 (atleta), derivados do conceito de PAL (*Physical Activity Level*) da FAO/OMS. |
| Custo calórico das modalidades | Ainsworth, B. E. et al. *Compendium of Physical Activities: a second update of codes and MET values*. **Medicine & Science in Sports & Exercise**, 2011. Os valores `kpm` do app derivam de METs convertidos para kcal/min em um indivíduo de referência de 75 kg. |
| Composição dos alimentos | Valores aproximados por 100 g, consolidados a partir de tabelas públicas de composição (TACO — Tabela Brasileira de Composição de Alimentos; USDA FoodData Central). **São estimativas educacionais, não substituem rotulagem ou orientação profissional.** |

### Conversões usadas

```
MET → kcal/min  ≈  MET × 3,5 × peso(kg) ÷ 200
IMC             =  peso ÷ altura²
1RM (Epley)     =  carga × (1 + repetições ÷ 30)
```

---

## 2. Padrões e documentação web

| Tema | Referência |
| --- | --- |
| Acessibilidade | W3C. *Web Content Accessibility Guidelines (WCAG) 2.1*. Recomendação W3C, 2018. |
| ARIA | W3C. *Accessible Rich Internet Applications (WAI-ARIA) 1.2*. |
| PWA | Google / web.dev. *Progressive Web Apps* — manifest, service worker e critérios de instalabilidade. |
| Service Worker e Cache API | MDN Web Docs. *Service Worker API* e *CacheStorage*. |
| Armazenamento local | MDN Web Docs. *Window.localStorage*. |
| Canvas 2D | MDN Web Docs. *Canvas API* e *CanvasRenderingContext2D*. |
| Rotas por hash | MDN Web Docs. *Window: hashchange event*. |
| Tipografia e layout | CSS Grid, Flexbox e Custom Properties (MDN). |

---

## 3. Imagens

O projeto usa **fotografias reais** (nenhum emoji) para heróis, grupos musculares, refeições, esportes e quadras.

| Grupo | Arquivos | Origem |
| --- | --- | --- |
| Herói e treinos | `hero-gym.jpg`, `workout-a.jpg`, `workout-b.jpg`, `workout-c.jpg`, `comp-banner.jpg` | Pexels |
| Grupos musculares | `g-peito.jpg`, `g-costas.jpg`, `g-pernas.jpg`, `g-gluteos.jpg`, `g-ombros.jpg`, `g-biceps.jpg`, `g-triceps.jpg`, `g-abdomen.jpg`, `g-panturrilha.jpg`, `g-cardio.jpg`, `g-funcional.jpg` | Pexels; uma imagem de supino com barra proveniente do Wikimedia Commons |
| Refeições | `m-cafe.jpg`, `m-almoco.jpg`, `m-lanche.jpg`, `m-janta.jpg` | Pexels |
| Esportes | `s-futebol.jpg`, `s-basquete.jpg`, `s-volei.jpg`, `s-beachtennis.jpg`, `s-tenis.jpg`, `s-corrida.jpg`, `s-natacao.jpg` | Pexels |
| Quadras | `q-society.jpg`, `q-basquete.jpg`, `q-tenis.jpg`, `q-areia.jpg` | Pexels |
| **Exercícios (biblioteca)** | 58 arquivos em `assets/ex/<exId>.jpg` | **free-exercise-db** (57 fotos) + **Wikimedia Commons** (1 foto: burpee) |
| **Alimentos (diário)** | 77 arquivos em `assets/food/<foodId>.jpg` | **Wikipédia / Wikimedia Commons** + **Openverse/Flickr** (tabela completa abaixo) |

### Licenças

- **Pexels License** — uso gratuito, inclusive comercial, sem exigência de atribuição. <https://www.pexels.com/license/>
- **free-exercise-db** — acervo aberto de exercícios com fotos de demonstração sob **Unlicense (domínio público)**, sem exigência de atribuição. <https://github.com/yuhonas/free-exercise-db>
- **Wikipédia / Wikimedia Commons** — imagens sob **CC BY-SA / CC BY / CC0 / domínio público**; nas licenças CC a atribuição ao autor e a menção à licença são obrigatórias (por isso cada foto de alimento aponta para a sua página de origem).
- **Openverse / Flickr** — fotos sob **CC BY, CC BY-SA ou CC0**, com autor e licença indicados na página de origem.

O rodapé do app (Perfil) já exibe: *"Fotos: Pexels (licença Pexels) e Wikimedia Commons (CC BY-SA)."*

### Como completar a atribuição

Se o app for publicado além do ambiente acadêmico, registre o crédito de cada arquivo:

| Arquivo | Autor | Licença | URL de origem |
| --- | --- | --- | --- |
| `g-peito.jpg` (supino) | *a preencher* | CC BY-SA | *a preencher* |
| `assets/ex/burpee.jpg` | **Taco Fleur** | **CC BY-SA 4.0** | <https://commons.wikimedia.org/wiki/File:Burpee_4_Hips_High.jpg> |
| `assets/ex/*.jpg` (demais 57) | free-exercise-db | Unlicense (domínio público) | <https://github.com/yuhonas/free-exercise-db> |
| demais arquivos | Pexels | Pexels License | *opcional* |

> A atribuição da foto do burpee também aparece **dentro do app**, no rodapé do modal do exercício (`EX_PHOTO_CREDITS` em [`js/exphotos.js`](../js/exphotos.js)).

#### Como o acervo de exercícios foi montado

1. Cada um dos 58 exercícios foi associado ao movimento equivalente no *dataset* `free-exercise-db` (o mesmo movimento, não apenas o mesmo grupo muscular).
2. O quadro que mostra a **execução** foi escolhido manualmente entre as duas fotos disponíveis por exercício.
3. As imagens foram recortadas em **720×480** com zoom ajustado por exercício, para o corpo aparecer em quadro (fotos abertas demais ficavam ilegíveis no card).
4. Exercícios sem foto equivalente no acervo foram tratados: `burpee` usa uma foto do Wikimedia Commons e `flexao-pike` usa a foto de *handstand push-up* (mesmo padrão de empurrar vertical). O exercício antes chamado “flexão com joelhos apoiados” virou **“flexão inclinada (mãos no apoio)”**, com passos ajustados ao movimento da foto.
5. Os arquivos finais somam ~2,3 MB, entram no precache do service worker e são servidos offline.

> As imagens foram selecionadas manualmente em bancos de uso livre durante o desenvolvimento. Os arquivos locais estão em `assets/img/` e foram redimensionados/comprimidos para uso no app.


### Fotos de alimentos (assets/food)

Uma **foto por alimento** (77), recortada em 360×360. A maior parte vem das imagens de artigos da **Wikipédia / Wikimedia Commons**; o resto vem do **Openverse/Flickr**. Todas as licenças são livres (CC BY, CC BY-SA, CC0 ou domínio público) — o link de cada linha leva à página de origem com o autor e a licença completa.

| Alimento | Origem | Licença | Página de origem |
| --- | --- | --- | --- |
| `abacate` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Abacate> |
| `abacaxi` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Pineapple-fruit.jpg> |
| `abobrinha` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Abobrinha> |
| `acai` | Flickr (via Openverse) | by-sa 2.0 | <https://www.flickr.com/photos/49506223@N00/6216647640> |
| `acucar` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/A%C3%A7%C3%BAcar> |
| `agua-coco` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/%C3%81gua_de_coco> |
| `albumina` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/10990983@N07/6661330145> |
| `alface` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:2018-06-18_(109)_Lactuca_sativa_(garden_lettuce)_at_Bichlhäusl_in_Frankenfels,_Austria.jpg> |
| `amendoas` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/60879087@N02/5605239684> |
| `amendoim` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/26865339@N00/2351628831> |
| `arroz-branco` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:A_food_flask_of_cooked_white_rice.jpg> |
| `arroz-integral` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Brown_Rice.jpg> |
| `atum` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:17-07-2017_Can_of_Tuna_in_olive_oil,_Poveira,_Portugal.JPG> |
| `aveia` | Wikipédia (artigo) | livre (Commons) | <https://en.wikipedia.org/wiki/Oatmeal> |
| `azeite` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Azeite> |
| `banana` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Banana> |
| `barra-cereal` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Barra_de_cereal> |
| `batata` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Batata> |
| `batata-doce` | Wikimedia Commons | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Baked_Cinnamon_Sweet_Potatoes_(30863441397).jpg> |
| `beterraba` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Beterraba> |
| `biscoito` | Wikimedia Commons | GFDL 1.2 | <https://commons.wikimedia.org/wiki/File:6cookies.JPG> |
| `brocolis` | Wikipédia (artigo) | livre (Commons) | <https://en.wikipedia.org/wiki/Broccoli> |
| `cafe` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Caf%C3%A9> |
| `camarao` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/48986833@N00/8460777550> |
| `carne-moida` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:2020-06-03_02_46_31_A_cooked_Kirkland_one-quarter_pound_ground_beef_patty_in_the_Dulles_section_of_Sterling,_Loudoun_County,_Virginia.jpg> |
| `carne-patinho` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Grilled_Sirloin_Steak_in_Black_Pepper_Sauce.jpg> |
| `castanha-para` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Bertholletia_excelsa_seeds_closeup.jpg> |
| `cenoura` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/36131061@N00/35819369> |
| `cerveja` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Cerveja> |
| `chocolate` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Chocolate> |
| `clara` | Wikimedia Commons | CC BY-SA 3.0 | <https://commons.wikimedia.org/wiki/File:Bowl_of_egg_whites.jpg> |
| `couve` | Wikipédia (artigo) | livre (Commons) | <https://en.wikipedia.org/wiki/Kale> |
| `coxinha` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Coxinha> |
| `cuscuz` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Cuscuz> |
| `feijao-carioca` | Wikipédia (artigo) | livre (Commons) | <https://en.wikipedia.org/wiki/Pinto_bean> |
| `feijao-preto` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:2015_1012_Preserved_black_beans_douchi_close-up.jpg> |
| `frango-coxa` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Chicken_Drumstick_with_Jalapeño.jpg> |
| `frango-peito` | Flickr (via Openverse) | by-sa 2.0 | <https://www.flickr.com/photos/188303370@N04/49859594076> |
| `grao-bico` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Chana_Ko_Dal.jpg> |
| `hamburguer` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Hamb%C3%BArguer> |
| `iogurte-grego` | Wikimedia Commons | CC BY-SA 3.0 | <https://commons.wikimedia.org/wiki/File:Greek_yoghurt_with_honey.jpg> |
| `iogurte-natural` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Iogurte> |
| `laranja` | Wikimedia Commons | Public domain | <https://commons.wikimedia.org/wiki/File:Ambersweet_oranges.jpg> |
| `leite-desnatado` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Leite> |
| `leite-integral` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Leite> |
| `lentilha` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/58367355@N00/6858972746> |
| `maca` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Ma%C3%A7%C3%A3> |
| `macarrao` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Macarr%C3%A3o> |
| `mamao` | Flickr (via Openverse) | cc0 1.0 | <https://www.flickr.com/photos/62295966@N07/5794721246> |
| `mandioca` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Boiled_cassava,.jpg> |
| `manga` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Cut_mangoes_on_plate.jpg> |
| `manteiga` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Manteiga> |
| `mel` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Mel> |
| `melancia` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/30070299@N06/9464995143> |
| `morango` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/7163248@N04/2842525085> |
| `mussarela` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Mussarela> |
| `ovo` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Ovo_cozido> |
| `pao-frances` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/P%C3%A3o_franc%C3%AAs> |
| `pao-integral` | Flickr (via Openverse) | by 2.0 | <https://www.flickr.com/photos/21001756@N06/2852527000> |
| `pao-queijo` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Cheesebread.jpg> |
| `pasta-amendoim` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Manteiga_de_amendoim> |
| `pepino` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Pepino> |
| `pizza` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Pizza> |
| `queijo-minas` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Queijo_Minas> |
| `quinoa` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Quinoa> |
| `refrigerante` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Refrigerante> |
| `requeijao` | Wikimedia Commons | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:2019-10-12_15_31_00_A_open_carton_of_Harris_Teeter_Plain_Cream_Cheese_Spread_in_the_Dulles_section_of_Sterling,_Loudoun_County,_Virginia.jpg> |
| `salmao` | Flickr (via Openverse) | by-sa 2.0 | <https://www.flickr.com/photos/10559879@N00/4176072824> |
| `sardinha` | Wikimedia Commons | CC BY-SA 3.0 | <https://commons.wikimedia.org/wiki/File:2006_sardines_can_open.jpg> |
| `suco-laranja` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Suco_de_laranja> |
| `sushi` | Wikipédia (artigo) | livre (Commons) | <https://pt.wikipedia.org/wiki/Sushi> |
| `tapioca` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Boiled_Tapioca_food.jpg> |
| `tilapia` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Grilled_tilapia.jpg> |
| `tofu` | Wikipédia (artigo) | livre (Commons) | <https://en.wikipedia.org/wiki/Tofu> |
| `tomate` | Wikimedia Commons | GFDL 1.2 | <https://commons.wikimedia.org/wiki/File:Bright_red_tomato_and_cross_section02.jpg> |
| `uva` | Wikimedia Commons | GFDL 1.2 | <https://commons.wikimedia.org/wiki/File:Close_up_grapes.jpg> |
| `whey` | Wikimedia Commons | CC BY / CC BY-SA / PD | <https://commons.wikimedia.org/wiki/File:Mixing_a_protein_shake_in_a_kitchen_while_preparing_to_serve_a_drink.jpg> |

> Os arquivos finais estão em [ssets/food](../assets/food), em 360×360, e entram no precache do service worker (funciona offline).

### Identidade visual (autoral)

Os arquivos de [`../assets/brand`](../assets/brand) foram **criados para este projeto** (marca do grupo, SVG desenhado à mão e composições gráficas geradas a partir de fotos do próprio app), sem dependência de marcas de terceiros:

| Arquivo | Origem |
| --- | --- |
| `herafit-logo.png` | marca do grupo: wordmark **HERA FIT** (recorte com fundo transparente) |
| `herafit-mark.svg` | símbolo derivado do wordmark (letra **H** sobre tile escuro), vetor autoral |
| `nutricao-hero.jpg` | composição sobre foto Pexels (`m-janta.jpg`) |
| `og-cover.jpg` | composição sobre foto Pexels (`m-cafe.jpg`) |

---

## 4. Ferramentas

| Ferramenta | Uso |
| --- | --- |
| VS Code | editor |
| Navegador Chromium (DevTools) | depuração, auditoria de PWA e acessibilidade |
| Playwright (via assistente) | validação automatizada das telas e captura das imagens de documentação |
| PowerShell 5.1 | servidor local (`serve.ps1`) e servidor da rede (`serve-rede.ps1`) |

### Bibliotecas de terceiros

O app em si não usa nenhuma. Duas exceções, ambas documentadas:

| Biblioteca | Licença | Onde | Para quê |
| --- | --- | --- | --- |
| `qrcode-generator` (Kazuhiko Arase) | MIT | `js/qrcode.js`, só no `apresentacao.html` | gerar o QR code da plateia com o endereço atual |
| `jsQR` (cozmo) | Apache-2.0 | **não distribuída** | usada apenas na validação, para decodificar o QR gerado e conferir o conteúdo |

---

## 5. Como citar este projeto

```text
HERAFIT: aplicação web para treinos, dietas, esportes e competições.
Trabalho de Conclusão de Curso — [instituição], [ano].
Disponível em: [repositório]. Acesso em: [data].
```
