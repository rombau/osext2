describe('Page.TaxOverview', () => {

	/** @type {ExtensionData} */ let data;
	/** @type {Page.TaxOverview} */ let page;

	beforeEach(() => {
		data = new ExtensionData();
		page = new Page.TaxOverview();
	});

	it('should extract current account and transfer balances', (done) => {

		Fixture.getDocument('steuer.php', doc => {

			page.extract(doc, data);

			expect(data.team.accountBalance).toEqual(34940517);
			expect(data.team.transferBalance).toEqual(-1000000);
			expect(data.team.transfermarketBalance).toEqual(500000);
			expect(data.team.auctionmarketBalance).toEqual(500000);

			done();
		});
	});

	it('should display projected end balance and tax', (done) => {

		Options.forecastSeasons = 2;
		data.nextZat = 49;
		data.nextZatSeason = 16;
		let endOfSeason16 = new MatchDay(16, SEASON_MATCH_DAYS);
		endOfSeason16.accountBalance = 47186489;
		endOfSeason16.accountBalanceBeforeTaxes = 47186489;
		endOfSeason16.taxStartBalance = 35186489;
		endOfSeason16.taxTransferBalance = -1000000;
		endOfSeason16.taxTransfermarketBalance = 500000;
		endOfSeason16.taxAuctionmarketBalance = 500000;
		endOfSeason16.taxBase = 12000000;
		endOfSeason16.taxes = -2400000;
		endOfSeason16.accountBalancePromise = Promise.resolve(endOfSeason16);
		let endOfSeason17 = new MatchDay(17, SEASON_MATCH_DAYS);
		endOfSeason17.accountBalance = 55186489;
		endOfSeason17.accountBalanceBeforeTaxes = 55186489;
		endOfSeason17.taxStartBalance = 47186489;
		endOfSeason17.taxTransferBalance = 0;
		endOfSeason17.taxTransfermarketBalance = 0;
		endOfSeason17.taxAuctionmarketBalance = 0;
		endOfSeason17.taxBase = 8000000;
		endOfSeason17.taxes = -800000;
		endOfSeason17.accountBalancePromise = Promise.resolve(endOfSeason17);
		spyOn(data.team, 'getMatchDaysWithBalance').and.returnValue([endOfSeason16, endOfSeason17]);

		Fixture.getDocument('steuer.php', doc => {

			page.extract(doc, data);
			page.extend(doc, data);

			Promise.all([endOfSeason16.accountBalancePromise, endOfSeason17.accountBalancePromise]).then(() => {
				let rows = Array.from(doc.querySelectorAll('tr'));
				expect(rows[0].cells[1].textContent).toEqual('Aktuell');
				expect(rows[0].cells[2].textContent).toEqual('Ende Saison 16');
				expect(rows[0].cells[3].textContent).toEqual('Ende Saison 17');

				expect(rows.find(row => row.cells[0].textContent.trim() === 'Kontostand:').cells[1].textContent).toEqual('34.940.517');

				expect(rows.find(row => row.cells[0].textContent.trim() === 'Kontostand:').cells[2].textContent).toEqual('47.186.489');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Zwischensumme:').cells[2].textContent).toEqual('12.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Transfers:').cells[2].textContent).toEqual('-1.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Transfermarkt:').cells[2].textContent).toEqual('500.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Versteigerungsmarkt:').cells[2].textContent).toEqual('500.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Bargeld:').cells[2].textContent).toEqual('12.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Endergebnis:').cells[2].textContent).toEqual('12.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Steuern:').cells[2].textContent).toEqual('-2.400.000');

				expect(rows.find(row => row.cells[0].textContent.trim() === 'Kontostand:').cells[3].textContent).toEqual('55.186.489');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Zwischensumme:').cells[3].textContent).toEqual('8.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Transfers:').cells[3].textContent).toEqual('0');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Transfermarkt:').cells[3].textContent).toEqual('0');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Versteigerungsmarkt:').cells[3].textContent).toEqual('0');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Bargeld:').cells[3].textContent).toEqual('8.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Endergebnis:').cells[3].textContent).toEqual('8.000.000');
				expect(rows.find(row => row.cells[0].textContent.trim() === 'Steuern:').cells[3].textContent).toEqual('-800.000');

				expect(data.team.getMatchDaysWithBalance).toHaveBeenCalledWith(16, data.lastMatchDay, data.viewSettings);

				done();
			});
		});
	});

});