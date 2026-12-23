/* Empêche un autre site d'afficher celui-ci dans un cadre. */
if (top !== self) try { top.location = self.location.href; } catch (e) { document.documentElement.style.display = 'none'; }
