/* Filtrerer foredragene, mens man skriver i søgeboksen. */
(function() {

	var form = document.getElementById('soeg'),
		felt = document.getElementById('soeg-felt'),
		status = document.getElementById('soeg-status'),
		kolonner = Array.prototype.slice.call(document.querySelectorAll('#foredrag-liste > div'));

	if (!form || !felt || !kolonner.length)
		return;

	// Små bogstaver, og é = e, ü = u osv. Men æ, ø og å er selvstændige bogstaver og bevares.
	function rens(tekst) {
		return tekst.toLowerCase()
			.normalize('NFC')
			.replace(/å/g, '\u0001')
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.replace(/\u0001/g, 'å')
			.replace(/[’'´`]/g, '')
			.replace(/\s+/g, ' ')
			.trim();
	}

	// Husk hvert foredrag, dets tekst og dets oprindelige kolonne.
	var foredrag = [];

	kolonner.forEach(function(kolonne) {
		Array.prototype.forEach.call(kolonne.querySelectorAll('article.item'), function(element) {

			var kopi = element.querySelector('header').cloneNode(true);

			Array.prototype.forEach.call(kopi.querySelectorAll('.foto'), function(foto) {
				foto.parentNode.removeChild(foto);
			});

			foredrag.push({
				element: element,
				kolonne: kolonne,
				titel: rens(element.querySelector('h3').textContent),
				tekst: rens(kopi.textContent)
			});

		});
	});

	function filtrer() {

		var ord = rens(felt.value).split(' ').filter(Boolean),
			iTitel = [],
			iTekst = [];

		function indeholderAlle(tekst) {
			return ord.every(function(o) { return tekst.indexOf(o) !== -1; });
		}

		foredrag.forEach(function(f) {
			if (indeholderAlle(f.titel))
				iTitel.push(f);
			else if (indeholderAlle(f.tekst))
				iTekst.push(f);
			else
				f.element.style.display = 'none';
		});

		// Foredrag med søgeordet i titlen kommer først.
		var fundet = iTitel.concat(iTekst),
			prKolonne = Math.ceil(fundet.length / kolonner.length);

		// Uden søgning står alt på sin oprindelige plads. Ellers fordeles resultaterne på kolonnerne.
		fundet.forEach(function(f, i) {
			f.element.style.display = '';
			(ord.length ? kolonner[Math.floor(i / prKolonne)] : f.kolonne).appendChild(f.element);
		});

		if (!ord.length)
			status.textContent = '';
		else if (!fundet.length)
			status.textContent = 'Ingen foredrag passer til din søgning';
		else
			status.textContent = 'Viser ' + fundet.length + ' af ' + foredrag.length + ' foredrag';

		// Sidens højde er ændret, så menuen skal genberegne afsnittenes placering.
		if (window.jQuery)
			window.jQuery(window).trigger('resize');

	}

	felt.addEventListener('input', filtrer);

	felt.addEventListener('keydown', function(e) {
		if (e.key === 'Escape') {
			felt.value = '';
			filtrer();
		}
	});

	// Enter skal ikke genindlæse siden, men lukke tastaturet på mobilen.
	form.addEventListener('submit', function(e) {
		e.preventDefault();
		felt.blur();
	});

	// Browseren kan huske teksten i feltet, når man går tilbage til siden.
	window.addEventListener('pageshow', function() {
		if (felt.value)
			filtrer();
	});

	form.hidden = false;

})();
