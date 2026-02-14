// script.js: controles mejorados para reproductor y scroll horizontal con la rueda
document.addEventListener('DOMContentLoaded', () => {
	const tracks = [
		'Assets/track1.mp3',
		'Assets/track2.mp3',
		'Assets/track3.mp3'
	];

	const audio = document.getElementById('audio');
	const btnPlay = document.getElementById('play');
	const btnPause = document.getElementById('pause');
	const btnPrev = document.getElementById('prev');
	const btnNext = document.getElementById('next');
	const album = document.querySelector('.album');

	let index = 0;

	function loadTrack(i) {
		if (!tracks[i]) return;
		audio.src = tracks[i];
		audio.load();
	}

	function playTrack() { audio.play().catch(()=>{}); }
	function pauseTrack() { audio.pause(); }

	function updateButtons() {
		const playing = !audio.paused && !audio.ended && audio.currentTime > 0;
		btnPlay.disabled = playing;
		btnPause.disabled = !playing;
	}

	btnPlay.addEventListener('click', () => { playTrack(); });
	btnPause.addEventListener('click', () => { pauseTrack(); });

	btnPrev.addEventListener('click', () => {
		index = (index - 1 + tracks.length) % tracks.length;
		loadTrack(index);
		playTrack();
	});

	btnNext.addEventListener('click', () => {
		index = (index + 1) % tracks.length;
		loadTrack(index);
		playTrack();
	});

	audio.addEventListener('play', updateButtons);
	audio.addEventListener('pause', updateButtons);
	audio.addEventListener('ended', () => { btnNext.click(); updateButtons(); });

	// inicializar primer track
	loadTrack(index);
	updateButtons();

	// Scroll horizontal con la rueda del ratón
	// Si el álbum tiene overflow horizontal, convertir la rueda vertical en desplazamiento horizontal
	if (album) {
		window.addEventListener('wheel', (e) => {
			if (album.scrollWidth <= album.clientWidth) return; // no hay overflow
			// permitir scroll si se está interactuando con algún control de formulario
			const target = e.target;
			if (target.closest && target.closest('input, textarea, select, button')) return;

			// Prevenir el scroll vertical por defecto y desplazar el álbum horizontalmente
			e.preventDefault();
			const multiplier = 1.5; // suaviza la sensibilidad
			const delta = e.deltaY * multiplier;
			album.scrollBy({ left: delta, behavior: 'smooth' });
		}, { passive: false });
	}
});

// Lightbox / pantalla completa para imágenes y vídeo
document.addEventListener('DOMContentLoaded', () => {
	const lightbox = document.getElementById('lightbox');
	const lbImg = lightbox.querySelector('.lightbox__img');
	const lbVideo = lightbox.querySelector('.lightbox__video');
	const lbTitle = lightbox.querySelector('.lightbox__title');
	const lbPoem = lightbox.querySelector('.lightbox__poem');
	const lbClose = lightbox.querySelector('.lightbox__close');

	function openLightboxImage(src, title, poem) {
		lbVideo.style.display = 'none';
		lbVideo.pause();
		lbImg.style.display = 'block';
		lbImg.src = src;
		lbImg.alt = title || '';
		lbTitle.textContent = title || '';
		lbPoem.textContent = poem || '';
		lightbox.setAttribute('aria-hidden', 'false');
		// intentar entrar en fullscreen (requiere gesto del usuario, click cuenta)
		try { lightbox.requestFullscreen().catch(()=>{}); } catch (e){}
	}

	function openLightboxVideo(src, title, poem) {
		lbImg.style.display = 'none';
		lbVideo.style.display = 'block';
		lbVideo.src = src;
		lbTitle.textContent = title || '';
		lbPoem.textContent = poem || '';
		lightbox.setAttribute('aria-hidden', 'false');
		try { lightbox.requestFullscreen().catch(()=>{}); } catch (e){}
		lbVideo.play().catch(()=>{});
	}

	function closeLightbox() {
		lightbox.setAttribute('aria-hidden', 'true');
		if (document.fullscreenElement) {
			document.exitFullscreen().catch(()=>{});
		}
		lbVideo.pause();
		lbVideo.src = '';
		lbImg.src = '';
	}

	// Abrir imagen/video al hacer click en las miniaturas
	document.querySelectorAll('.photo').forEach((card) => {
		const img = card.querySelector('img');
		const video = card.querySelector('video');
		const title = card.querySelector('h3')?.textContent || '';
		const poem = card.querySelector('.poem')?.textContent || '';
		if (img) {
			img.style.cursor = 'zoom-in';
			img.addEventListener('click', (e) => {
				e.stopPropagation();
				openLightboxImage(img.src, title, poem);
			});
		}
		if (video) {
			video.style.cursor = 'pointer';
			video.addEventListener('click', (e) => {
				e.stopPropagation();
				// abrir versión fullscreen del vídeo
				openLightboxVideo(video.currentSrc || video.src, title, poem);
			});
		}
	});

	// Cerrar lightbox
	lbClose.addEventListener('click', closeLightbox);
	lightbox.addEventListener('click', (e) => {
		if (e.target === lightbox) closeLightbox();
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && lightbox.getAttribute('aria-hidden') === 'false') closeLightbox();
	});
});

