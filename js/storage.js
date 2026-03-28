export function saveFavorite(route) {
  const favs = JSON.parse(localStorage.getItem("favs")) || [];
  favs.push(route);
  localStorage.setItem("favs", JSON.stringify(favs));
}