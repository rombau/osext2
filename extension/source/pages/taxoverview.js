Page.TaxOverview = class extends Page {

	constructor () {

		super('Steuerübersicht', 'steuer.php');
	}

	/**
	 * @param {Document} doc
	 * @param {ExtensionData} data
	 */
	extract (doc, data) {

		data.team.accountBalance = this.getCellValue(doc, 'Derzeit:');
		data.team.transferBalance = this.getCellValue(doc, 'Transfers:');
		data.team.transfermarketBalance = this.getCellValue(doc, 'Transfermarkt:');
		data.team.auctionmarketBalance = this.getCellValue(doc, 'Versteigerungsmarkt:');
	}

	/**
	 * @param {Document} doc
	 * @param {String} label
	 * @returns {Number}
	 */
	getCellValue (doc, label) {

		let labelCell = Array.from(doc.querySelectorAll('td')).find(cell => cell.textContent.trim() === label);
		return +labelCell?.nextElementSibling?.textContent.trim().replaceAll('.', '');
	}

	/**
	 * @param {Document} doc
	 * @param {ExtensionData} data
	 */
	extend (doc, data) {

		let table = doc.getElementsByTagName('table')[0];
		let forecastCells = {};

		Array.from(table.rows).forEach((row, rowIdx) => {

			let rowLabel = row.cells[0].textContent.trim();
			if (rowLabel === 'Derzeit:') row.cells[0].textContent = 'Kontostand:';

			if (row.querySelector('hr')) row.cells[0].colSpan = 2 + Options.forecastSeasons;

			Array.from(row.cells).forEach((cell, cellIdx) => {
				cell.classList.remove('MINUS');
				cell.classList.remove('PLUS');

				let value = +cell.textContent.trim();
				if (cell.textContent.trim().startsWith('-')) {
					cell.classList.add('MINUS');
				}
				else if (rowIdx > 2 && cellIdx > 0 && value > 0) {
					cell.classList.add('PLUS');
				}
			});
		});

		let headerRow = table.rows[1].cloneNode(true);
		headerRow.cells[0].textContent = '';
		headerRow.cells[1].textContent = 'Aktuell';
		headerRow.cells[1].style.textAlign = 'right';
		headerRow.cells[1].style.fontWeight = 'bold';
		headerRow.cells[1].style.paddingLeft = '50px';
		HtmlUtil.styleExtensionElement(headerRow);
		table.rows[0].parentNode.insertBefore(headerRow, table.rows[0]);

		let spacerRow = table.rows[6].cloneNode(true);
		HtmlUtil.styleExtensionElement(spacerRow);
		table.rows[0].parentNode.insertBefore(spacerRow, table.rows[1]);

		let balanceStart = this.getCellValue(doc, 'Saisonstart:');
		let matchDays = data.team.getMatchDaysWithBalance(data.nextMatchDay.season, data.lastMatchDay, data.viewSettings)

		for (let season = data.nextMatchDay.season; season < data.nextMatchDay.season + Options.forecastSeasons; season++) {

			let seasonMatchDays = matchDays.filter(matchDay => matchDay.season === season);

			let seasonHeaderCell = headerRow.cells[1].cloneNode(true);
			seasonHeaderCell.textContent = `Ende Saison ${season}`;
			headerRow.appendChild(seasonHeaderCell);

			Array.from(table.rows).slice(1).forEach(row => {
				let rowLabel = row.cells[0].textContent.trim();
				if (row.cells.length < 2) return;

				let forecastCell = row.cells[1].cloneNode(true);
				forecastCell.classList = [];
				forecastCell.textContent = '...';
				HtmlUtil.styleExtensionElement(forecastCell);
				row.appendChild(forecastCell);
				forecastCells[rowLabel] = forecastCells[rowLabel] || {};
				forecastCells[rowLabel][season] = forecastCell;
			});

			seasonMatchDays.find(matchDay => matchDay.zat === SEASON_MATCH_DAYS).accountBalancePromise.then(matchDay => {

				let balanceEnd = matchDay.accountBalanceBeforeTaxes;
				let balanceDiff = matchDay.accountBalanceBeforeTaxes - matchDay.taxStartBalance;

				let sumTransfers = matchDay.taxTransferBalance || 0;
				let sumTransfermarket = matchDay.taxTransfermarketBalance || 0;
				let sumAuctionmarket = matchDay.taxAuctionmarketBalance || 0;
				let sumCash = balanceDiff;

				let sum = matchDay.taxBase || 0;
				let taxes = matchDay.taxes || 0;

				forecastCells['Saisonstart:'][season].textContent = balanceStart.toLocaleString();
				forecastCells['Kontostand:'][season].textContent = balanceEnd.toLocaleString();
				forecastCells['Zwischensumme:'][season].textContent = balanceDiff.toLocaleString();
				forecastCells['Transfers:'][season].textContent = sumTransfers.toLocaleString();
				forecastCells['Transfermarkt:'][season].textContent = sumTransfermarket.toLocaleString();
				forecastCells['Versteigerungsmarkt:'][season].textContent = sumAuctionmarket.toLocaleString();
				forecastCells['Bargeld:'][season].textContent = sumCash.toLocaleString();
				forecastCells['Endergebnis:'][season].textContent = sum.toLocaleString();
				forecastCells['Steuern:'][season].textContent = taxes.toLocaleString();

				balanceDiff !== 0 && forecastCells['Zwischensumme:'][season].classList.add(balanceDiff < 0 ? 'MINUS' : 'PLUS');
				sumTransfers !== 0 && forecastCells['Transfers:'][season].classList.add(sumTransfers < 0 ? 'MINUS' : 'PLUS');
				sumTransfermarket !== 0 && forecastCells['Transfermarkt:'][season].classList.add(sumTransfermarket < 0 ? 'MINUS' : 'PLUS');
				sumAuctionmarket !== 0 && forecastCells['Versteigerungsmarkt:'][season].classList.add(sumAuctionmarket < 0 ? 'MINUS' : 'PLUS');
				sumCash !== 0 && forecastCells['Bargeld:'][season].classList.add(sumCash < 0 ? 'MINUS' : 'PLUS');
				sum !== 0 && forecastCells['Endergebnis:'][season].classList.add(sum < 0 ? 'MINUS' : 'PLUS');
				taxes !== 0 && forecastCells['Steuern:'][season].classList.add(taxes < 0 ? 'MINUS' : 'PLUS');

				balanceStart = balanceEnd + taxes;

			}).catch(this.logger.error);
		}
	}
}