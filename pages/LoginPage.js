class LoginPage {
  constructor(page) {
    this.page = page;
  }

  /**
   * Abre o modal de login, preenche as credenciais e submete o formulário.
   */
  async login(email, senha) {
    const btnTriggerProfile = '[data-cy="btn-trigger-profile"]';
    const inputEmail        = '[data-cy="login-email"]';
    const inputSenha        = '[data-cy="login-password"]';
    const btnEntrar         = '[data-cy="login-submit"]';

    await this.page.click(btnTriggerProfile);
    await this.page.waitForSelector(inputEmail, { state: 'visible' });
    await this.page.fill(inputEmail, email);
    await this.page.fill(inputSenha, senha);
    await this.page.click(btnEntrar);
  }

  /**
   * Valida que o login foi bem-sucedido verificando a visibilidade
   * dos elementos "Favoritos" e "Calendário" na página.
   */
  async validarLogado(expect) {
    const textoFavoritos  = 'p.chakra-text.css-0:text("Favoritos")';
    const textoCalendario = 'p.chakra-text.css-0:text("Calendário")';

    await this.page.waitForSelector(textoFavoritos,  { state: 'visible', timeout: 15000 });
    await this.page.waitForSelector(textoCalendario, { state: 'visible', timeout: 15000 });

    await expect(this.page.locator(textoFavoritos)).toBeVisible();
    await expect(this.page.locator(textoCalendario)).toBeVisible();
  }
}

module.exports = { LoginPage };