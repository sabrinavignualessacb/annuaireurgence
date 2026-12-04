export type EmergencyRole = 'SST' | 'EPI' | 'GUIDE' | 'SERRE_FILE';

export interface Zone {
  id: string;
  name: string;
  nearbyZoneIds: string[];
  epiSitePersonIds?: string[]; // E.P.I choisis pour le bloc SITE de cette zone
  sstAllInZone?: boolean; // Afficher tous les SST du site directement dans la zone (sans Proche ni Site)
  postingLocations?: string[]; // Endroits physiques où le plan de cette zone est affiché (non imprimé)
}

export interface Person {
  id: string;
  lastName: string;
  firstName: string;
  internalNumber: string;
  roles: EmergencyRole[];
  primaryZoneId: string;
  coveredZoneIds?: string[]; // Zones supplémentaires couvertes directement
  nearbyZoneIds: string[];
  trainingExpiryDate: string; // YYYY-MM-DD
  isActive: boolean;
}

export type EmergencyBoxShape = 'pills' | 'stacked' | 'rounded' | 'chamfer';

export interface PosterSettings {
  companyLogoDataUrl: string | null;
  companyLogoSizePx: number; // Hauteur du logo entreprise (28 à 84 px)
  sstLogoDataUrl: string | null;
  epiLogoDataUrl: string | null;
  evacuationLogoDataUrl: string | null;
  serreFileLogoDataUrl: string | null;
  guideLogoDataUrl: string | null;
  pictogramSizePx: number; // Taille des logos SST / EPI / Évacuation (30 à 96 px)
  roleBadgeSizePx: number; // Taille des logos Serre-file / Guide (20 à 44 px)
  companyName: string;
  lastUpdatedDate: string; // DD/MM/YYYY
  autoUpdateDate: boolean;
  headerHeightPx: number; // Hauteur du bandeau rouge Annuaire d'urgence
  zoneScale: number; // Facteur d'agrandissement de la zone active (1.0 à 1.55)
  zoneRowSpacingPx: number; // Interligne / espacement vertical « Dans la zone » (0 à 8 px)
  nearbyRowSpacingPx: number; // Interligne / espacement vertical « Proche de la zone » (0 à 6 px)
  siteRowSpacingPx: number; // Interligne / espacement vertical des listes « Site » (0 à 6 px)
  uniformFontSize: boolean; // Conserver la même taille de police sur l'intégralité de l'annuaire
  emergencyBoxShape: EmergencyBoxShape;
}

export interface AppData {
  zones: Zone[];
  people: Person[];
  activeZoneId: string;
  settings: PosterSettings;
}

export const ROLE_LABELS: Record<EmergencyRole, string> = {
  SST: 'S.S.T (Secouriste)',
  EPI: 'E.P.I (Équipier Première Intervention)',
  GUIDE: "Guide d'évacuation",
  SERRE_FILE: 'Serre-file',
};

export const ROLE_SHORT_LABELS: Record<EmergencyRole, string> = {
  SST: 'SST',
  EPI: 'EPI',
  GUIDE: 'Guide',
  SERRE_FILE: 'Serre-file',
};

export const CONFIDENTIALITY_NOTICE =
  'Ce document est soumis à la politique de confidentialité : interne';
