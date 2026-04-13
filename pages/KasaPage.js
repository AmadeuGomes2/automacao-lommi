class KasaPage {
  constructor(page) {
    this.page = page;
    this.url  = 'https://www.kasa.live/';
  }

  async acessar() {
    await this.page.goto(this.url, { waitUntil: 'networkidle' });
  }

  async obterTitulo() {
    return await this.page.title();
  }

  async obterURL() {
    return this.page.url();
  }

  /**
   * Busca um time pelo nome e clica no resultado exato do dropdown.
   * Utiliza regex ^termo(\s|$) para evitar cliques em nomes parciais.
   * Exemplo: "Flamengo" não clica em "Flamengos"; "Palmeiras" aceita "Palmeiras SP".
   */
  async buscarTime(nomeTime) {
    const inputBuscaTime      = '#filter-team';
    const containerResultados = '.chakra-stack.css-n21gh5';

    await this.page.click(inputBuscaTime);
    await this.page.click(inputBuscaTime);
    await this.page.fill(inputBuscaTime, '');
    await this.page.type(inputBuscaTime, nomeTime, { delay: 80 });

    await this.page.waitForSelector(containerResultados, { state: 'visible' });

    const regraExata = new RegExp(`^${nomeTime}(\\s|$)`, 'i');
    const itemExato  = this.page
      .locator(`${containerResultados} div.css-0`)
      .getByText(regraExata);

    await itemExato.first().waitFor({ state: 'visible' });
    await itemExato.first().click();
  }

  /**
   * Valida que a URL contém team_name correspondente ao time buscado
   * e que ao menos um card de resultado exibe o nome do time.
   */
  async validarResultadoBusca(expect, nomeTime) {
    const cardResultado = '.css-17ia9vk';

    await this.page.waitForURL(/busca/, { timeout: 10000 });

    const urlObj        = new URL(this.page.url());
    const teamNameNaUrl = urlObj.searchParams.get('team_name') ?? '';

    const normalizar = (str) =>
      str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

    expect(
      normalizar(teamNameNaUrl).startsWith(normalizar(nomeTime)) ||
      normalizar(teamNameNaUrl).includes(normalizar(nomeTime)),
      `Query param team_name "${teamNameNaUrl}" não contém "${nomeTime}"`
    ).toBeTruthy();

    await this.page.waitForLoadState('networkidle', { timeout: 15000 });
    await this.page.waitForSelector(cardResultado, { state: 'visible' });

    await this.page.waitForFunction(
      ({ seletor, nome }) => {
        const cards = document.querySelectorAll(seletor);
        return [...cards].some((el) =>
          el.textContent.toLowerCase().includes(nome.toLowerCase())
        );
      },
      { seletor: cardResultado, nome: nomeTime },
      { timeout: 15000 }
    );
  }
}

module.exports = { KasaPage };