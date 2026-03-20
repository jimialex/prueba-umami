"use client";

import { useEffect, useState } from "react";

import type { ServiceStatus } from "@/src/domain/entities/service-status";

interface HomeShellProps {
  apiHealth: ServiceStatus;
  appBaseUrl: string;
  apiBaseUrl: string;
  umamiUrl: string;
}

export function HomeShell({
  apiHealth,
  appBaseUrl,
  apiBaseUrl,
  umamiUrl,
}: HomeShellProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("theme");
    const nextTheme = storedTheme === "dark" ? "dark" : "light";

    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
  }, []);

  function handleThemeToggle() {
    const nextTheme = theme === "light" ? "dark" : "light";

    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("theme", nextTheme);
    setTheme(nextTheme);
  }

  const healthTone =
    apiHealth.status.toLowerCase() === "ok" ? "dashboard__status--ok" : "dashboard__status--warn";

  return (
    <main className="dashboard">
      <section className="dashboard__shell">
        <div className="dashboard__hero">
          <div className="dashboard__hero-copy">
            <header className="dashboard__topbar">
              <span className="dashboard__eyebrow">FastAPI + Next.js + Umami</span>
              <button
                type="button"
                className="theme-toggle"
                onClick={handleThemeToggle}
                aria-label={`Cambiar a tema ${theme === "light" ? "oscuro" : "claro"}`}
                aria-pressed={theme === "dark"}
              >
                <span className="theme-toggle__track">
                  <span className="theme-toggle__thumb" />
                </span>
                <span className="theme-toggle__label">
                  {theme === "light" ? "Light" : "Dark"}
                </span>
              </button>
            </header>
            <h1 className="dashboard__title">Panel local para operar web, API y analytics.</h1>
            <p className="dashboard__lead">
              El stack ya corre sobre una sola base PostgreSQL. Desde esta portada puedes validar
              rápido los accesos principales y el estado del backend.
            </p>
            <div className="dashboard__actions">
              <a className="dashboard__button dashboard__button--primary" href={appBaseUrl}>
                Abrir frontend
              </a>
              <a className="dashboard__button" href={`${apiBaseUrl}/api/docs`}>
                Ver API docs
              </a>
              <a className="dashboard__button" href={umamiUrl}>
                Abrir Umami
              </a>
            </div>
          </div>

          <aside className="dashboard__signal">
            <p className="dashboard__signal-label">Estado backend</p>
            <div className={`dashboard__status ${healthTone}`}>
              <span className="dashboard__status-dot" />
              <strong>{apiHealth.status}</strong>
            </div>
            <p className="dashboard__signal-text">{apiHealth.service}</p>
            <code className="dashboard__code">{apiBaseUrl}</code>
          </aside>
        </div>

        <div className="dashboard__grid">
          <article className="dashboard__card dashboard__card--accent">
            <p className="dashboard__card-kicker">Accesos</p>
            <h2>Entradas iniciales del entorno</h2>
            <ul className="dashboard__list">
              <li>Frontend: {appBaseUrl}</li>
              <li>API: {apiBaseUrl}</li>
              <li>Swagger: {apiBaseUrl}/api/docs</li>
              <li>Umami: {umamiUrl}</li>
            </ul>
          </article>

          <article className="dashboard__card">
            <p className="dashboard__card-kicker">Credenciales</p>
            <h2>Acceso inicial a Umami</h2>
            <ul className="dashboard__list">
              <li>Usuario: admin</li>
              <li>Password: umami</li>
              <li>Cámbiala apenas ingreses si la base está limpia.</li>
            </ul>
          </article>

          <article className="dashboard__card">
            <p className="dashboard__card-kicker">Arquitectura</p>
            <h2>Un solo PostgreSQL</h2>
            <p>
              FastAPI y Umami comparten la misma instancia `postgres`. Si quieres aislar datos más
              adelante, conviene separar por schemas o por una segunda base lógica.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
