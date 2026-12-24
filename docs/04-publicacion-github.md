# 4. Publicación y Flujo en GitHub

El proyecto está vinculado al repositorio remoto:

- **Remoto (`origin`)**: `https://github.com/JhardelLP-Studio/Family-Awards.git`
- **Rama principal**: `main`

---

## Archivos excluidos (`.gitignore`)

El archivo `.gitignore` ignora archivos temporales del sistema operativo y logs locales (`.DS_Store`, `Thumbs.db`, `desktop.ini`, `*.log`), manteniendo versionados los recursos visuales (`assets/`), audios (`audio/`), código (`index.html`, `styles.css`, `data.js`, `app.js`) y documentación (`docs/`).

---

## Cómo subir nuevos cambios desde Git Bash o terminal

Cada vez que edites premios en `data.js` o agregues nuevas imágenes/audios, ejecuta dentro de la carpeta del proyecto:

```bash
git status
git add .
git commit -m "Describe tu cambio aqui"
git push -u origin main
```

Si Windows necesita mostrar la ventana de inicio de sesión de GitHub por primera vez:

```bash
git -c credential.helper=manager push -u origin main
```
