class FavoritosPage {
  constructor(page) {
    this.page = page;
  }

  /**
   * Navega até a seção de times favoritos a partir da página inicial.
   */
  async abrirFavoritos() {
    const linkFavoritos    = 'p.chakra-text.css-0:text("Favoritos")';
    const headingFavoritos = 'h2.chakra-heading:text("Times favoritos")';

    await this.page.click(linkFavoritos);
    await this.page.waitForSelector(headingFavoritos, { state: 'visible' });
  }

  /**
   * Pesquisa um time, clica em "Add" na linha exata do resultado e confirma com "Concluir".
   * Utiliza p[title] para evitar clicar em times com nomes semelhantes.
   */
  async adicionarTimeFavorito(nomeTime) {
    const btnFavoritarTime = '[data-cy="btn-favorite-team"]';
    const inputPesquisa    = '[data-cy="input-search-teams"]';
    const btnConcluir      = '[data-cy="btn-submit-teams"]';
    await this.page.waitForTimeout(10000);
    await this.page.click(btnFavoritarTime);
    await this.page.waitForSelector(inputPesquisa, { state: 'visible' });
    await this.page.fill(inputPesquisa, nomeTime);

    const linhaExata = this.page
      .locator('div.css-1bntj9o')
      .filter({ has: this.page.locator(`p[title="${nomeTime}"]`) });

    await linhaExata.waitFor({ state: 'visible' });
    await linhaExata.locator('button.chakra-button.css-6cuto3').click();
    await this.page.click(btnConcluir);
  }

  /**
   * Entra no modo de edição, remove o time pelo botão X e salva as alterações.
   */
  async removerTimeFavorito(nomeTime) {
    const btnEditar = '[data-cy="btn-edit-teams"]';
    const btnSalvar = '[data-cy="btn-save-teams"]';

    await this.page.click(btnEditar);

    const linhaEdicao = this.page
      .locator('div.css-1a4nd1s')
      .filter({ has: this.page.locator(`div[title="${nomeTime}"]`) });

    await linhaEdicao.waitFor({ state: 'visible' });
    await linhaEdicao.locator('button.chakra-button.css-di3rc').click();
    await this.page.click(btnSalvar);
  }

  /**
   * Verifica que o time não está mais visível na listagem de favoritos.
   */
  async validarTimeRemovidoDaLista(expect, nomeTime) {
    const itemNaLista = this.page.locator(`div.css-1ixn91n p[title="${nomeTime}"]`);

    await expect(itemNaLista).not.toBeVisible();
  }
}

module.exports = { FavoritosPage };