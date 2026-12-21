import type { ReactNode } from "react"
import Link from "next/link"
import { deleteLogement, deletePhotoGalerie, deleteService, saveLogement, savePhotoGalerie, saveService } from "@/app/(team)/dashboard/actions"
import { ActionForm, BoutonConfirme, Champ, inputClass } from "./form"
import { PhotosField } from "./photos-field"
import type { DashLogement, DashService, Entree } from "@/lib/dashboard"
import { str } from "@/lib/dashboard"

const Retour = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="px-2 py-2.5 text-sm text-muted-foreground hover:text-foreground">{children}</Link>
)

/** English version, folded: the site uses it on /en; empty means the site translates the French itself. */
const Anglais = ({ children }: { children: ReactNode }) => (
  <details className="rounded-md border border-border p-3">
    <summary className="cursor-pointer text-sm font-medium">Version anglaise (site en anglais)</summary>
    <p className="mt-1 text-xs text-muted-foreground">Laisse vide : le site traduit lui-même le texte français.</p>
    <div className="mt-3 grid gap-4">{children}</div>
  </details>
)

const Visible = ({ on, aide }: { on: boolean; aide: string }) => (
  <label className="flex items-start gap-3 rounded-md border border-border p-3">
    <input type="checkbox" name="visible" defaultChecked={on} className="mt-0.5 size-5 accent-[#cd9a51]" />
    <span>
      <span className="block text-sm font-medium">Visible sur le site</span>
      <span className="block text-xs text-muted-foreground">{aide}</span>
    </span>
  </label>
)

export { Anglais }

export function LogementForm({ logement, lectureSeule }: { logement?: DashLogement; lectureSeule: boolean }) {
  const l = logement
  return (
    <ActionForm
      action={saveLogement}
      lectureSeule={lectureSeule}
      bouton={l ? "Enregistrer" : "Ajouter le logement"}
      autres={
        <>
          <Retour href="/dashboard/logements">Retour</Retour>
          {l && <span className="ml-auto"><BoutonConfirme action={deleteLogement} id={l.id} lectureSeule={lectureSeule} texte="Supprimer" question={`Supprimer « ${l.nom} » ? Il disparaîtra du site et de SSS.`} /></span>}
        </>
      }
    >
      {l && <input type="hidden" name="id" value={l.id} />}
      <Champ label="Photos" aide="La première photo est celle qu'on voit en premier sur le site.">
        <PhotosField initial={l?.photos} />
      </Champ>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Nom"><input name="nom" required defaultValue={l?.nom} className={inputClass} /></Champ>
        <Champ label="Type">
          <select name="categorie" defaultValue={l?.categorie ?? "Studio"} className={inputClass}>
            <option>Studio</option>
            <option>Chambre</option>
          </select>
        </Champ>
        <Champ label="Prix par nuit (FCFA)"><input name="prix" required inputMode="numeric" defaultValue={l?.prix ?? ""} className={inputClass} /></Champ>
        <Champ label="Nombre de personnes"><input name="capacite" inputMode="numeric" defaultValue={l?.capacite} className={inputClass} /></Champ>
        <Champ label="Surface" aide="Par exemple : 45 m²"><input name="surface" defaultValue={l?.surface} className={inputClass} /></Champ>
        <Champ label="Position" aide="1 s'affiche en premier."><input name="ordre" inputMode="numeric" defaultValue={l ? l.ordre : ""} className={inputClass} /></Champ>
      </div>
      <Champ label="Description"><textarea name="description" rows={4} defaultValue={l?.description} className={inputClass} /></Champ>
      <Champ label="Équipements" aide="Séparés par des virgules : Wi-Fi, Climatisation, Cuisine"><textarea name="equipements" rows={2} defaultValue={l?.equipements} className={inputClass} /></Champ>
      <Champ label="Phrase d'accroche" aide="Une ligne sous le nom du logement."><input name="accroche" defaultValue={str(l?.meta.accroche)} className={inputClass} /></Champ>
      <Anglais>
        <Champ label="Nom en anglais"><input name="nomEn" defaultValue={str(l?.meta.name_en)} className={inputClass} /></Champ>
        <Champ label="Accroche en anglais"><input name="accrocheEn" defaultValue={str(l?.meta.accroche_en)} className={inputClass} /></Champ>
        <Champ label="Description en anglais"><textarea name="descriptionEn" rows={4} defaultValue={str(l?.meta.description_en)} className={inputClass} /></Champ>
        <Champ label="Équipements en anglais" aide="Séparés par des virgules"><textarea name="equipementsEn" rows={2} defaultValue={Array.isArray(l?.meta.equipements_en) ? l.meta.equipements_en.join(", ") : str(l?.meta.equipements_en)} className={inputClass} /></Champ>
      </Anglais>
      <Visible on={l?.visible ?? true} aide="Décoche pour le cacher : il reste enregistré, mais les visiteurs ne le voient plus et ne peuvent plus le réserver." />
    </ActionForm>
  )
}

export function ServiceForm({ service, lectureSeule }: { service?: DashService; lectureSeule: boolean }) {
  const s = service
  return (
    <ActionForm
      action={saveService}
      lectureSeule={lectureSeule}
      bouton={s ? "Enregistrer" : "Ajouter le service"}
      autres={
        <>
          <Retour href="/dashboard/services">Retour</Retour>
          {s && <span className="ml-auto"><BoutonConfirme action={deleteService} id={s.id} lectureSeule={lectureSeule} texte="Supprimer" question={`Supprimer « ${s.nom} » ? Il disparaîtra du site et de SSS.`} /></span>}
        </>
      }
    >
      {s && <input type="hidden" name="id" value={s.id} />}
      <Champ label="Nom"><input name="nom" required defaultValue={s?.nom} className={inputClass} /></Champ>
      <Champ label="Description"><textarea name="description" rows={3} defaultValue={s?.description} className={inputClass} /></Champ>
      <Champ label="Détails"><textarea name="details" rows={3} defaultValue={s?.details} className={inputClass} /></Champ>
      <div className="grid gap-4 sm:grid-cols-3">
        <Champ label="Prix (FCFA)" aide="Pas affiché sur le site, mais le concierge peut l'annoncer aux clients."><input name="prix" inputMode="numeric" defaultValue={s?.prix || ""} className={inputClass} /></Champ>
        <Champ label="Période" aide="Par exemple : par jour"><input name="periode" defaultValue={s?.periode} className={inputClass} /></Champ>
        <Champ label="Position" aide="1 s'affiche en premier."><input name="ordre" inputMode="numeric" defaultValue={s ? s.ordre : ""} className={inputClass} /></Champ>
      </div>
      <Anglais>
        <Champ label="Nom en anglais"><input name="nomEn" defaultValue={str(s?.meta.name_en)} className={inputClass} /></Champ>
        <Champ label="Description en anglais"><textarea name="descriptionEn" rows={3} defaultValue={str(s?.meta.description_en).split(/\n\s*\n/)[0]} className={inputClass} /></Champ>
        <Champ label="Détails en anglais"><textarea name="detailsEn" rows={3} defaultValue={str(s?.meta.description_en).split(/\n\s*\n/).slice(1).join("\n\n")} className={inputClass} /></Champ>
        <Champ label="Période en anglais" aide="Par exemple : per day"><input name="periodeEn" defaultValue={str(s?.meta.periode_en)} className={inputClass} /></Champ>
      </Anglais>
      <Visible on={s?.visible ?? true} aide="Décoche pour le cacher sans le supprimer." />
    </ActionForm>
  )
}

export function GalerieForm({ entree, categories, lectureSeule }: { entree?: Entree; categories: string[]; lectureSeule: boolean }) {
  const d = entree?.data
  const url = str(d?.photo)
  return (
    <ActionForm
      action={savePhotoGalerie}
      lectureSeule={lectureSeule}
      bouton={entree ? "Enregistrer" : "Ajouter à la galerie"}
      autres={
        <>
          <Retour href="/dashboard/galerie">Retour</Retour>
          {entree && <span className="ml-auto"><BoutonConfirme action={deletePhotoGalerie} id={entree.id} lectureSeule={lectureSeule} texte="Retirer" question="Retirer cette photo de la galerie du site ?" /></span>}
        </>
      }
    >
      {entree && <input type="hidden" name="id" value={entree.id} />}
      <Champ label="Photo"><PhotosField max={1} initial={url ? [{ url, key: "", alt: str(d?.titre) }] : []} /></Champ>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Titre"><input name="titre" required defaultValue={str(d?.titre)} className={inputClass} /></Champ>
        <Champ label="Catégorie">
          <select name="categorie" defaultValue={str(d?.categorie) || categories[0]} className={inputClass}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Champ>
      </div>
      <Champ label="Description"><textarea name="description" rows={2} defaultValue={str(d?.description)} className={inputClass} /></Champ>
      <Anglais>
        <Champ label="Titre en anglais"><input name="titreEn" defaultValue={str(d?.["Titre EN"] ?? d?.titreEn)} className={inputClass} /></Champ>
        <Champ label="Description en anglais"><textarea name="descriptionEn" rows={2} defaultValue={str(d?.["Description EN"] ?? d?.descriptionEn)} className={inputClass} /></Champ>
      </Anglais>
      <Champ label="Position" aide="1 s'affiche en premier."><input name="position" inputMode="numeric" defaultValue={str(d?.position)} className={`${inputClass} max-w-32`} /></Champ>
    </ActionForm>
  )
}
