import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo, ThemeToggle } from '../components/AppShell';
import { MatchMeter, SkillTags } from '../components/Match';
import OfferCard from '../components/OfferCard';
import Pagination from '../components/Pagination';
import PieStat, { slicesFrom } from '../components/PieStat';
import UploadPill from '../components/UploadPill';
import {
  APPLICATION_TONE,
  Avatar,
  Button,
  CardSkeleton,
  EmptyState,
  Field,
  ICON_NAMES,
  Icon,
  Input,
  Modal,
  Pill,
  Segmented,
  Select,
  Skeleton,
  SkillPicker,
  Stat,
  Toast,
} from '../components/ui';
import { APPLICATION_STATUS, MODALITY, MODALITY_TONE } from '../data/constants';
import { useApp } from '../store/AppContext';
import { ROUTES } from '../routes';

/*
 * Galería de componentes: muestra cada pieza reutilizable por separado, con datos de ejemplo
 * escritos aquí mismo. No llama a la API ni necesita sesión (ruta /componentes).
 */

const SAMPLE_OFFER = {
  id: 1,
  title: 'Desarrollador Frontend React',
  company: { trade_name: 'Tecnología Oriente' },
  modality: 'hybrid',
  location: 'Barcelona',
  salary_range: '$900 - $1.200',
  days_ago: 2,
  saved: false,
  application: null,
};
const OFFER_SKILLS = ['React', 'Tailwind', 'Laravel', 'SQL'];
const MY_SKILLS = ['React', 'Tailwind'];
const ALL_SKILLS = ['React', 'Tailwind', 'Laravel', 'SQL', 'Docker'];

function Section({ title, used, children }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {used && <p className="mt-1 text-sm text-muted">Se usa en: {used}</p>}
      </div>
      <div className="rounded-xl border border-line bg-surface p-5">{children}</div>
    </section>
  );
}

export default function Componentes() {
  const { actions } = useApp();
  const [role, setRole] = useState('professional');
  const [skills, setSkills] = useState(['React']);
  const [modalOpen, setModalOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [page, setPage] = useState(2);
  const [uploadRound, setUploadRound] = useState(0);

  const have = OFFER_SKILLS.filter((s) => MY_SKILLS.includes(s));
  const missing = OFFER_SKILLS.filter((s) => !MY_SKILLS.includes(s));
  const pct = Math.round((have.length / OFFER_SKILLS.length) * 100);
  const meta = { current_page: page, last_page: 5, per_page: 6, total: 28, from: (page - 1) * 6 + 1, to: Math.min(page * 6, 28) };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:px-6">
          <Logo />
          <span className="hidden text-sm text-muted sm:inline">Galería de componentes</span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link to={ROUTES.login} className="text-sm font-semibold text-brand hover:underline">
              Volver a la app
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6">
        <div className="animate-rise">
          <h1 className="text-3xl font-bold">Componentes reutilizables</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Cada pieza vive en <code>src/components</code> y se usa en varias pantallas. Aquí se ven por separado, con datos de ejemplo.
            Prueba el botón de tema (sol/luna) para verlos en claro y oscuro.
          </p>
        </div>

        <Section title="Button" used="las 5 pantallas (formularios, paneles, ventanas y paginación)">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primario</Button>
            <Button variant="secondary">Secundario</Button>
            <Button variant="ghost">Fantasma</Button>
            <Button variant="ok">Aprobar</Button>
            <Button variant="danger">Eliminar</Button>
            <Button disabled>Desactivado</Button>
            <Button size="sm">Pequeño</Button>
            <Button variant="secondary">
              <Icon name="plus" />
              Con icono
            </Button>
          </div>
        </Section>

        <Section title="Icon" used="botones, navegación, tarjetas y avisos">
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-9">
            {ICON_NAMES.map((name) => (
              <li key={name} className="flex flex-col items-center gap-1.5 rounded-lg bg-sunken p-3 text-muted">
                <Icon name={name} className="h-6 w-6 text-ink" />
                <span className="text-xs">{name}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Field, Input, Select y Segmented" used="Login, Registro y los diálogos de empresa y profesional">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Correo electrónico" hint="Texto de ayuda debajo del campo.">
              {(props) => <Input type="email" placeholder="nombre@dominio.com" {...props} />}
            </Field>
            <Field label="Con error" error="El correo debe tener el formato nombre@dominio.com.">
              {(props) => <Input defaultValue="correo-mal" {...props} />}
            </Field>
            <Field label="Modalidad">
              {(props) => (
                <Select defaultValue="remote" {...props}>
                  {Object.entries(MODALITY).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <div>
              <p className="mb-1.5 text-sm font-semibold">Tipo de cuenta</p>
              <Segmented
                label="Tipo de cuenta"
                value={role}
                onChange={setRole}
                options={[
                  { value: 'professional', label: 'Profesional' },
                  { value: 'company', label: 'Empresa' },
                ]}
              />
            </div>
          </div>
        </Section>

        <Section title="SkillPicker" used="registro del profesional, perfil y publicación de ofertas">
          <SkillPicker all={ALL_SKILLS} value={skills} onChange={setSkills} />
          <p className="mt-3 text-sm text-muted">Elegidas: {skills.join(', ') || 'ninguna'}</p>
        </Section>

        <Section title="Pill, Avatar y Stat" used="listas de postulaciones, ofertas, usuarios y resúmenes">
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(APPLICATION_STATUS).map(([key, label]) => (
              <Pill key={key} tone={APPLICATION_TONE[key]}>
                {label}
              </Pill>
            ))}
            <Pill tone="brand">Remoto</Pill>
            <Avatar name="Ana Pérez" className="ml-4" />
            <Avatar name="Luis Gómez" />
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Postulaciones" value={12} />
            <Stat label="Aceptadas" value={3} tone="ok" />
            <Stat label="Compatibilidad media" value={68} note="Contador animado" tone="brand" />
          </div>
        </Section>

        <Section title="MatchMeter y SkillTags" used="tarjetas de oferta y pantalla de acceso">
          <div className="flex flex-wrap items-center gap-6">
            <MatchMeter pct={pct} />
            <SkillTags have={have} missing={missing} />
          </div>
        </Section>

        <Section title="OfferCard" used="panel del profesional (explorar y guardadas)">
          <OfferCard
            offer={{ ...SAMPLE_OFFER, saved }}
            match={{ pct, have, missing }}
            onSave={() => setSaved((v) => !v)}
            onApply={() => actions.toast('Así se vería tu postulación enviada.')}
          />
        </Section>

        <Section title="PieStat" used="panel del profesional y de la empresa (Recharts)">
          <div className="grid gap-4 sm:grid-cols-2">
            <PieStat
              title="Postulaciones por estado"
              slices={slicesFrom({ pending: 5, reviewed: 3, accepted: 2, rejected: 1 }, APPLICATION_STATUS, APPLICATION_TONE)}
            />
            <PieStat title="Por modalidad" slices={slicesFrom({ remote: 6, onsite: 2, hybrid: 3 }, MODALITY, MODALITY_TONE)} />
          </div>
        </Section>

        <Section title="Pagination" used="todas las listas paginadas desde la API">
          <Pagination meta={meta} onPage={setPage} />
        </Section>

        <Section title="EmptyState, Skeleton y CardSkeleton" used="listas vacías y carga de datos">
          <div className="grid gap-4 sm:grid-cols-2">
            <EmptyState title="Aún no hay postulaciones" action={<Button variant="secondary">Explorar ofertas</Button>}>
              Cuando te postules, aparecerán aquí.
            </EmptyState>
            <div className="space-y-3">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
              <CardSkeleton />
            </div>
          </div>
        </Section>

        <Section title="UploadPill" used="ventana «Actualizar currículum» del profesional (framer-motion)">
          <UploadPill
            key={uploadRound}
            accept="application/pdf"
            validate={(f) => (f.type === 'application/pdf' ? '' : 'El archivo debe ser un PDF.')}
            onUpload={(file, onProgress) =>
              new Promise((resolve) => {
                let sent = 0;
                const timer = setInterval(() => {
                  sent = Math.min(sent + 0.1, 1);
                  onProgress(sent);
                  if (sent === 1) {
                    clearInterval(timer);
                    resolve();
                  }
                }, 150);
              })
            }
            onDone={() => actions.toast('Subida de ejemplo terminada (no se envió a ningún servidor).')}
            idleLabel="Suelta tu PDF aquí o elígelo"
            hint="Ejemplo con envío simulado. En la app envía el currículum de verdad."
          />
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => setUploadRound((n) => n + 1)}>
            Reiniciar ejemplo
          </Button>
        </Section>

        <Section title="Modal y Toast" used="editar skills, subir CV, publicar oferta, avisos de éxito y error">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setModalOpen(true)}>Abrir ventana</Button>
            <Button variant="secondary" onClick={() => actions.toast('Cambios guardados.')}>
              Aviso de éxito
            </Button>
            <Button variant="danger" onClick={() => actions.toast('No se pudo guardar.', 'bad')}>
              Aviso de error
            </Button>
          </div>
        </Section>

        <p className="border-t border-line pt-6 text-sm text-muted">
          <strong className="text-ink">AppShell</strong> (barra y navegación de los paneles) y <strong className="text-ink">AuthLayout</strong>{' '}
          (marco de Login y Registro) son contenedores de pantalla completa: se ven en la propia app.
        </p>
      </main>

      <Modal
        open={modalOpen}
        title="Ventana de ejemplo"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => setModalOpen(false)}>Aceptar</Button>
          </>
        }
      >
        <p className="text-sm text-muted">Se cierra con Escape, con la X o haciendo clic fuera. El foco queda dentro mientras está abierta.</p>
      </Modal>
      <Toast />
    </div>
  );
}
