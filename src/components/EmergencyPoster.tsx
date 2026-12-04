import React, { useLayoutEffect, useRef, useState } from 'react';
import { ImagePlus, PhoneCall, Plus } from 'lucide-react';
import { Person, PosterSettings, Zone } from '../types';
import { PosterColumnsData } from '../utils/posterLogic';
import {
  EpiPictogram,
  EvacuationPictogram,
  RoleLetterBadge,
  SstPictogram,
} from './SafetyPictograms';

interface EmergencyPosterProps {
  activeZone: Zone | undefined;
  columns: PosterColumnsData;
  zonesById: Map<string, Zone>;
  settings: PosterSettings;
  onRequestLogoUpload?: () => void;
  onManageEpiSite?: () => void;
}

type PriorityTier = 'primary' | 'nearby' | 'site';

interface PersonRowProps {
  person: Person;
  zoneLabel?: string;
  accentColor: 'green' | 'red' | 'orange' | 'yellow';
  tier?: PriorityTier;
  zoneScale?: number;
  rowScale?: number;
  customPadY?: number;
}

const PersonRow: React.FC<PersonRowProps> = ({
  person,
  zoneLabel,
  accentColor,
  tier = 'primary',
  zoneScale = 1.15,
  rowScale = 1,
  customPadY,
}) => {
  const numColorMap = {
    green: 'text-[#006B39]',
    red: 'text-[#B91C1C]',
    orange: 'text-[#C2410C]',
    yellow: 'text-[#A16207]',
  };

  const isPrimary = tier === 'primary';
  const isNearby = tier === 'nearby';
  const isSite = tier === 'site';

  const effectiveScale = zoneScale * rowScale;
  const lastPx = Math.round(12.5 * effectiveScale * 10) / 10;
  const firstPx = Math.round(12 * effectiveScale * 10) / 10;
  const numPx = Math.round(12.5 * effectiveScale * 10) / 10;
  const padY =
    customPadY !== undefined
      ? customPadY
      : isPrimary
      ? 4
      : isNearby
      ? 3
      : 1;
  const rowLineHeight = Number((1.05 + Math.min(6, Math.max(0, padY)) * 0.04).toFixed(2));

  return (
    <div
      style={{ paddingTop: `${padY}px`, paddingBottom: `${padY}px` }}
      className={`flex items-baseline justify-between gap-2 border-b last:border-b-0 ${
        isPrimary
          ? 'border-slate-300/80'
          : isNearby
          ? 'border-slate-200/70'
          : 'border-slate-200/50'
      }`}
    >
      <div
        className={`min-w-0 flex-1 flex items-baseline gap-1.5 ${
          isSite ? 'flex-nowrap overflow-hidden whitespace-nowrap' : 'flex-wrap'
        }`}
      >
        <span
          style={{
            fontSize: `${lastPx}px`,
            lineHeight: rowLineHeight,
          }}
          className={`font-display uppercase tracking-tight ${
            isPrimary
              ? 'font-extrabold text-slate-950'
              : isNearby
              ? 'font-bold text-slate-800'
              : 'font-semibold text-slate-700 shrink-0'
          }`}
        >
          {person.lastName}
        </span>
        {person.firstName.trim() && (
          <span
            style={{
              fontSize: `${firstPx}px`,
              lineHeight: rowLineHeight,
            }}
            className={`${
              isPrimary
                ? 'font-semibold text-slate-900'
                : isNearby
                ? 'font-medium text-slate-700'
                : 'font-normal text-slate-600 shrink-0'
            }`}
          >
            {person.firstName}
          </span>
        )}
        {zoneLabel && (
          <span
            style={{
              fontSize: isSite ? `${Math.max(7, lastPx - 2)}px` : '9px',
              lineHeight: rowLineHeight,
            }}
            className={`font-medium truncate min-w-0 ${
              isSite ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            ({zoneLabel})
          </span>
        )}
      </div>
      <span
        style={{
          fontSize: `${numPx}px`,
          lineHeight: rowLineHeight,
        }}
        className={`font-mono-num shrink-0 whitespace-nowrap ${
          numColorMap[accentColor]
        } ${
          isPrimary
            ? 'font-extrabold'
            : isNearby
            ? 'font-bold'
            : 'font-semibold'
        }`}
      >
        N° {person.internalNumber}
      </span>
    </div>
  );
};

const EmptySectionNotice: React.FC<{ label?: string }> = ({
  label = 'Aucun personnel affecté',
}) => <p className="text-[11px] italic text-slate-400 py-1.5">{label}</p>;

export const EmergencyPoster: React.FC<EmergencyPosterProps> = ({
  activeZone,
  columns,
  settings,
  onRequestLogoUpload,
  onManageEpiSite,
}) => {
  const activeZoneName = activeZone ? activeZone.name : 'ZONE NON DÉFINIE';
  const headerHeight = settings.headerHeightPx ?? 68;
  const headerTitleSize = Math.round(Math.min(56, Math.max(26, headerHeight * 0.48)));
  const zoneScale = settings.zoneScale ?? 1.15;
  const zoneBannerFontSize = Math.round(14 * zoneScale * 10) / 10;
  const zoneBannerPadY = Math.round(5 * zoneScale * 10) / 10;
  const companyLogoSizePx = settings.companyLogoSizePx ?? 54;
  const pictogramSizePx = settings.pictogramSizePx ?? 44;
  const roleBadgeSizePx = settings.roleBadgeSizePx ?? 24;
  const zoneRowSpacingPx = Math.min(8, Math.max(0, settings.zoneRowSpacingPx ?? 4));
  const nearbyRowSpacingPx = Math.min(6, Math.max(0, settings.nearbyRowSpacingPx ?? 3));
  const siteRowSpacingPx = Math.min(6, Math.max(0, settings.siteRowSpacingPx ?? 1));
  const uniformFontSize = settings.uniformFontSize ?? true;
  const isSstAllInZone = Boolean(activeZone?.sstAllInZone);

  const sstAllListContainerRef = useRef<HTMLDivElement>(null);
  const siteListContainerRef = useRef<HTMLDivElement>(null);
  const epiSiteListContainerRef = useRef<HTMLDivElement>(null);
  const serreFileListContainerRef = useRef<HTMLDivElement>(null);
  const guideListContainerRef = useRef<HTMLDivElement>(null);

  const [fitState, setFitState] = useState({
    uniformScale: 1,
    sstAllScale: 1,
    sstSiteScale: 1,
    sstSitePadY: siteRowSpacingPx,
    epiSiteScale: 1,
    epiSitePadY: siteRowSpacingPx,
  });

  const fitTrackerRef = useRef({ key: '', passes: 0 });

  const measureKey = [
    activeZone?.id ?? '',
    isSstAllInZone,
    columns.sstZone.length,
    columns.sstNearby.length,
    columns.sstSite.length,
    columns.epiZone.length,
    columns.epiNearby.length,
    columns.epiSite.length,
    columns.evacSerreFile.length,
    columns.evacGuide.length,
    zoneScale,
    headerHeight,
    pictogramSizePx,
    roleBadgeSizePx,
    zoneRowSpacingPx,
    nearbyRowSpacingPx,
    siteRowSpacingPx,
    uniformFontSize,
  ].join('|');

  useLayoutEffect(() => {
    const evaluateFit = () => {
      if (fitTrackerRef.current.key !== measureKey) {
        fitTrackerRef.current = { key: measureKey, passes: 0 };
        const needsReset =
          fitState.uniformScale !== 1 ||
          fitState.sstAllScale !== 1 ||
          fitState.sstSiteScale !== 1 ||
          fitState.sstSitePadY !== siteRowSpacingPx ||
          fitState.epiSiteScale !== 1 ||
          fitState.epiSitePadY !== siteRowSpacingPx;
        if (needsReset) {
          setFitState({
            uniformScale: 1,
            sstAllScale: 1,
            sstSiteScale: 1,
            sstSitePadY: siteRowSpacingPx,
            epiSiteScale: 1,
            epiSitePadY: siteRowSpacingPx,
          });
          return;
        }
      }

      if (fitTrackerRef.current.passes >= 12) return;

      // 1. D'abord resserrer l'espacement vertical de SITE avant de réduire les polices
      let nextSstSitePadY = fitState.sstSitePadY;
      let nextEpiSitePadY = fitState.epiSitePadY;
      let padChanged = false;

      if (!isSstAllInZone && columns.sstSite.length > 0 && siteListContainerRef.current && nextSstSitePadY > 0) {
        const el = siteListContainerRef.current;
        if (el.clientHeight <= 0 || el.scrollHeight > el.clientHeight) {
          if (el.clientHeight <= 0) {
            nextSstSitePadY = 0;
          } else {
            const excess = el.scrollHeight - el.clientHeight;
            const step = Math.ceil((excess / (columns.sstSite.length * 2)) * 2) / 2;
            nextSstSitePadY = Math.max(0, Number((nextSstSitePadY - Math.max(0.5, step)).toFixed(1)));
          }
          if (nextSstSitePadY !== fitState.sstSitePadY) padChanged = true;
        }
      }

      if (columns.epiSite.length > 0 && epiSiteListContainerRef.current && nextEpiSitePadY > 0) {
        const el = epiSiteListContainerRef.current;
        if (el.clientHeight <= 0 || el.scrollHeight > el.clientHeight) {
          if (el.clientHeight <= 0) {
            nextEpiSitePadY = 0;
          } else {
            const excess = el.scrollHeight - el.clientHeight;
            const step = Math.ceil((excess / (columns.epiSite.length * 2)) * 2) / 2;
            nextEpiSitePadY = Math.max(0, Number((nextEpiSitePadY - Math.max(0.5, step)).toFixed(1)));
          }
          if (nextEpiSitePadY !== fitState.epiSitePadY) padChanged = true;
        }
      }

      if (padChanged) {
        fitTrackerRef.current.passes += 1;
        setFitState((prev) => ({
          ...prev,
          sstSitePadY: nextSstSitePadY,
          epiSitePadY: nextEpiSitePadY,
        }));
        return;
      }

      // 2. Ajustement de la taille de police si un bloc déborde encore
      const computeOverflowRatio = (
        el: HTMLDivElement | null,
        count: number
      ): { overflows: boolean; ratio: number } => {
        if (!el || count === 0) return { overflows: false, ratio: 1 };
        const available = el.clientHeight;
        const needed = el.scrollHeight;
        if (available <= 0) return { overflows: true, ratio: 0 };
        if (needed > available) return { overflows: true, ratio: available / needed };
        return { overflows: false, ratio: 1 };
      };

      if (uniformFontSize) {
        const checks = [
          computeOverflowRatio(isSstAllInZone ? sstAllListContainerRef.current : null, isSstAllInZone ? columns.sstZone.length : 0),
          computeOverflowRatio(!isSstAllInZone ? siteListContainerRef.current : null, !isSstAllInZone ? columns.sstSite.length : 0),
          computeOverflowRatio(epiSiteListContainerRef.current, columns.epiSite.length),
          computeOverflowRatio(serreFileListContainerRef.current, columns.evacSerreFile.length),
          computeOverflowRatio(guideListContainerRef.current, columns.evacGuide.length),
        ];
        const overflowing = checks.filter((c) => c.overflows);
        if (overflowing.length > 0 && fitState.uniformScale > 0.45) {
          fitTrackerRef.current.passes += 1;
          const worstRatio = Math.min(...overflowing.map((c) => c.ratio));
          let nextUniform = fitState.uniformScale;
          if (worstRatio <= 0) {
            nextUniform = Math.max(0.45, Number((fitState.uniformScale - 0.05).toFixed(2)));
          } else {
            const rawTarget = Math.max(0.45, Math.floor(worstRatio * fitState.uniformScale * 100) / 100);
            nextUniform = Math.max(
              0.45,
              Math.round(((fitState.uniformScale + rawTarget) / 2) * 100) / 100
            );
            if (nextUniform >= fitState.uniformScale) {
              nextUniform = Math.max(0.45, Number((fitState.uniformScale - 0.02).toFixed(2)));
            }
          }
          if (nextUniform !== fitState.uniformScale) {
            setFitState((prev) => ({ ...prev, uniformScale: nextUniform }));
          }
        }
      } else {
        let nextSstAllScale = fitState.sstAllScale;
        let nextSstSiteScale = fitState.sstSiteScale;
        let nextEpiSiteScale = fitState.epiSiteScale;
        let scaleChanged = false;

        const stepIndependent = (
          check: { overflows: boolean; ratio: number },
          current: number
        ): number => {
          if (!check.overflows || current <= 0.45) return current;
          if (check.ratio <= 0) return Math.max(0.45, Number((current - 0.05).toFixed(2)));
          let next = Math.max(0.45, Math.floor(check.ratio * current * 0.985 * 100) / 100);
          if (next >= current) next = Math.max(0.45, Number((current - 0.02).toFixed(2)));
          return next;
        };

        const cAll = computeOverflowRatio(isSstAllInZone ? sstAllListContainerRef.current : null, isSstAllInZone ? columns.sstZone.length : 0);
        const cSstSite = computeOverflowRatio(!isSstAllInZone ? siteListContainerRef.current : null, !isSstAllInZone ? columns.sstSite.length : 0);
        const cEpiSite = computeOverflowRatio(epiSiteListContainerRef.current, columns.epiSite.length);

        const sAll = stepIndependent(cAll, fitState.sstAllScale);
        const sSstSite = stepIndependent(cSstSite, fitState.sstSiteScale);
        const sEpiSite = stepIndependent(cEpiSite, fitState.epiSiteScale);

        if (sAll !== fitState.sstAllScale) {
          nextSstAllScale = sAll;
          scaleChanged = true;
        }
        if (sSstSite !== fitState.sstSiteScale) {
          nextSstSiteScale = sSstSite;
          scaleChanged = true;
        }
        if (sEpiSite !== fitState.epiSiteScale) {
          nextEpiSiteScale = sEpiSite;
          scaleChanged = true;
        }

        if (scaleChanged) {
          fitTrackerRef.current.passes += 1;
          setFitState((prev) => ({
            ...prev,
            sstAllScale: nextSstAllScale,
            sstSiteScale: nextSstSiteScale,
            epiSiteScale: nextEpiSiteScale,
          }));
        }
      }
    };

    evaluateFit();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(evaluateFit);
    if (sstAllListContainerRef.current) observer.observe(sstAllListContainerRef.current);
    if (siteListContainerRef.current) observer.observe(siteListContainerRef.current);
    if (epiSiteListContainerRef.current) observer.observe(epiSiteListContainerRef.current);
    if (serreFileListContainerRef.current) observer.observe(serreFileListContainerRef.current);
    if (guideListContainerRef.current) observer.observe(guideListContainerRef.current);
    return () => observer.disconnect();
  }, [measureKey, fitState, isSstAllInZone, columns, siteRowSpacingPx, uniformFontSize]);

  const globalRowScale = uniformFontSize ? fitState.uniformScale : 1;
  const headerColMinHeight = Math.max(104, pictogramSizePx + 20);

  return (
    <div
      className="poster-sheet bg-white text-slate-900 flex flex-col justify-between shadow-xl border-x-[12px] border-[#D91E18] overflow-hidden select-none"
      style={{
        width: '1188px',
        height: '840px', // Ratio exact A3 paysage (420 / 297 = 1.4141)
      }}
    >
      {/* 1. Bandeau supérieur rouge vif (hauteur paramétrable, titre centré uniquement) */}
      <header
        style={{ height: `${headerHeight}px` }}
        className="bg-[#D91E18] text-white px-6 flex items-center justify-center shrink-0"
      >
        <h1
          style={{ fontSize: `${headerTitleSize}px` }}
          className="font-display font-extrabold leading-none tracking-[0.07em] uppercase text-center"
        >
          ANNUAIRE D&apos;URGENCE
        </h1>
      </header>

      {/* 2. Corps principal : 3 colonnes */}
      <main className="flex-1 min-h-0 px-3 pt-2.5 pb-1.5 grid grid-cols-3 gap-3">
        {/* COLONNE GAUCHE : S.S.T (encadré vert) */}
        <section className="border-[2.5px] border-[#008749] rounded-md flex flex-col min-h-0 bg-white overflow-hidden">
          {/* En-tête SST — hauteur minimale dynamique alignée avec EPI et Évacuation */}
          <div
            style={{ minHeight: `${headerColMinHeight}px` }}
            className="bg-white border-b-2 border-[#008749] px-3 py-1.5 flex items-center gap-2.5 shrink-0"
          >
            <SstPictogram
              sizePx={pictogramSizePx}
              customLogoUrl={settings.sstLogoDataUrl}
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-extrabold text-[22px] text-[#006B39] leading-tight tracking-tight">
                S.S.T
              </h2>
              <p className="text-[12.5px] text-slate-700 leading-snug font-medium mt-0.5">
                Ils connaissent les gestes premiers secours en cas d&apos;accident...
              </p>
            </div>
          </div>

          <div
            className={`flex-1 min-h-0 flex flex-col overflow-hidden ${
              isSstAllInZone ? '' : 'divide-y divide-[#008749]/25'
            }`}
          >
            {/* Bloc 1 : Zone active — MIS EN ÉVIDENCE PRIORITAIRE */}
            <div
              className={`px-3 pt-2 pb-2 bg-[#DCFCE7]/80 ${
                isSstAllInZone
                  ? 'flex-1 min-h-0 flex flex-col overflow-hidden'
                  : 'border-b-2 border-[#008749]/50 flex-shrink-0'
              }`}
            >
              <div
                style={{
                  fontSize: `${zoneBannerFontSize}px`,
                  paddingTop: `${zoneBannerPadY}px`,
                  paddingBottom: `${zoneBannerPadY}px`,
                }}
                className="bg-[#008749] text-white font-display font-extrabold uppercase tracking-wider px-3 rounded-sm mb-1.5 text-center shadow-xs leading-tight shrink-0"
              >
                {activeZoneName}
              </div>
              {isSstAllInZone ? (
                <div ref={sstAllListContainerRef} className="flex-1 min-h-0 overflow-hidden">
                  {columns.sstZone.length > 0 ? (
                    <div>
                      {columns.sstZone.map((p) => (
                        <PersonRow
                          key={p.id}
                          person={p}
                          accentColor="green"
                          tier="primary"
                          zoneScale={zoneScale}
                          rowScale={uniformFontSize ? fitState.uniformScale : fitState.sstAllScale}
                          customPadY={zoneRowSpacingPx}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptySectionNotice label="Aucun S.S.T actif sur site" />
                  )}
                </div>
              ) : columns.sstZone.length > 0 ? (
                <div>
                  {columns.sstZone.map((p) => (
                    <PersonRow
                      key={p.id}
                      person={p}
                      accentColor="green"
                      tier="primary"
                      zoneScale={zoneScale}
                      rowScale={globalRowScale}
                      customPadY={zoneRowSpacingPx}
                    />
                  ))}
                </div>
              ) : (
                <EmptySectionNotice label="Aucun S.S.T dans cette zone" />
              )}
            </div>

            {/* Bloc 2 : PROCHE DE LA ZONE — Transparence intermédiaire */}
            {!isSstAllInZone && (
              <div className="px-3 py-1.5 flex-shrink-0">
                <div
                  style={{ fontSize: `${zoneBannerFontSize}px` }}
                  className="text-[#008749] font-display font-extrabold uppercase tracking-wider text-center leading-tight py-0.5 mb-1"
                >
                  PROCHE DE LA ZONE
                </div>
                <div className="opacity-65">
                  {columns.sstNearby.length > 0 ? (
                    <div>
                      {columns.sstNearby.map((p) => (
                        <PersonRow
                          key={p.id}
                          person={p}
                          accentColor="green"
                          tier="nearby"
                          zoneScale={zoneScale}
                          rowScale={globalRowScale}
                          customPadY={nearbyRowSpacingPx}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptySectionNotice label="Aucun S.S.T à proximité" />
                  )}
                </div>
              </div>
            )}

            {/* Bloc 3 : SITE — Plus grande transparence */}
            {!isSstAllInZone && (
              <div className="px-3 pt-1 pb-1.5 flex-1 min-h-0 flex flex-col overflow-hidden">
                <div
                  style={{ fontSize: `${zoneBannerFontSize}px` }}
                  className="text-slate-400 font-display font-extrabold uppercase tracking-wider text-center leading-tight py-0.5 mb-0.5 shrink-0"
                >
                  SITE
                </div>
                <div
                  ref={siteListContainerRef}
                  className="flex-1 min-h-0 overflow-hidden opacity-45"
                >
                  {columns.sstSite.length > 0 ? (
                    <div className="flex flex-col">
                      {columns.sstSite.map((p) => (
                        <PersonRow
                          key={p.id}
                          person={p}
                          accentColor="green"
                          tier="site"
                          zoneScale={zoneScale}
                          rowScale={uniformFontSize ? fitState.uniformScale : fitState.sstSiteScale}
                          customPadY={fitState.sstSitePadY}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptySectionNotice label="Aucun autre S.S.T actif sur site" />
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* COLONNE CENTRALE : ÉQUIPIERS DE PREMIÈRE INTERVENTION (encadré rouge) */}
        <section className="border-[2.5px] border-[#D91E18] rounded-md flex flex-col min-h-0 bg-white overflow-hidden">
          {/* En-tête EPI — hauteur minimale dynamique alignée avec SST et Évacuation */}
          <div
            style={{ minHeight: `${headerColMinHeight}px` }}
            className="bg-white border-b-2 border-[#D91E18] px-3 py-1.5 flex items-center gap-2.5 shrink-0"
          >
            <EpiPictogram
              sizePx={pictogramSizePx}
              customLogoUrl={settings.epiLogoDataUrl}
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-extrabold text-[16.5px] text-[#B91C1C] leading-[1.12] uppercase tracking-tight">
                ÉQUIPIERS DE PREMIÈRE INTERVENTION
              </h2>
              <p className="text-[12px] text-slate-700 leading-snug font-medium mt-0.5">
                Lutte contre le début d&apos;incendie et mise en sécurité...
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col divide-y divide-[#D91E18]/25 overflow-hidden">
            {/* Bloc 1 : Zone active — MIS EN ÉVIDENCE PRIORITAIRE */}
            <div className="px-3 pt-2 pb-2 bg-[#FEE2E2]/70 border-b-2 border-[#D91E18]/50 flex-shrink-0">
              <div
                style={{
                  fontSize: `${zoneBannerFontSize}px`,
                  paddingTop: `${zoneBannerPadY}px`,
                  paddingBottom: `${zoneBannerPadY}px`,
                }}
                className="bg-[#D91E18] text-white font-display font-extrabold uppercase tracking-wider px-3 rounded-sm mb-1.5 text-center shadow-xs leading-tight"
              >
                {activeZoneName}
              </div>
              {columns.epiZone.length > 0 ? (
                <div>
                  {columns.epiZone.map((p) => (
                    <PersonRow
                      key={p.id}
                      person={p}
                      accentColor="red"
                      tier="primary"
                      zoneScale={zoneScale}
                      rowScale={globalRowScale}
                      customPadY={zoneRowSpacingPx}
                    />
                  ))}
                </div>
              ) : (
                <EmptySectionNotice label="Aucun E.P.I dans cette zone" />
              )}
            </div>

            {/* Bloc 2 : PROCHE DE LA ZONE — Transparence intermédiaire */}
            <div
              className={
                columns.epiSite.length > 0
                  ? 'px-3 py-1.5 flex-shrink-0'
                  : 'px-3 py-2 flex-1 min-h-0 overflow-hidden'
              }
            >
              <div
                style={{ fontSize: `${zoneBannerFontSize}px` }}
                className="text-[#D91E18] font-display font-extrabold uppercase tracking-wider text-center leading-tight py-0.5 mb-1"
              >
                PROCHE DE LA ZONE
              </div>
              <div className="opacity-65">
                {columns.epiNearby.length > 0 ? (
                  <div>
                    {columns.epiNearby.map((p) => (
                      <PersonRow
                        key={p.id}
                        person={p}
                        accentColor="red"
                        tier="nearby"
                        zoneScale={zoneScale}
                        rowScale={globalRowScale}
                        customPadY={nearbyRowSpacingPx}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptySectionNotice label="Aucun E.P.I à proximité" />
                )}
              </div>
              {columns.epiSite.length === 0 && onManageEpiSite && (
                <div className="no-print mt-3 pt-2 border-t border-dashed border-[#D91E18]/25 flex justify-center">
                  <button
                    type="button"
                    onClick={onManageEpiSite}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-dashed border-[#D91E18]/45 bg-red-50/50 hover:bg-red-50 text-[#B91C1C] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter des E.P.I « SITE »</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bloc 3 : SITE (personnes choisies) — Plus grande transparence */}
            {columns.epiSite.length > 0 && (
              <div className="px-3 pt-1 pb-1.5 flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="relative flex items-center justify-center py-0.5 mb-0.5 shrink-0">
                  <div
                    style={{ fontSize: `${zoneBannerFontSize}px` }}
                    className="text-slate-400 font-display font-extrabold uppercase tracking-wider text-center leading-tight"
                  >
                    SITE
                  </div>
                  {onManageEpiSite && (
                    <button
                      type="button"
                      onClick={onManageEpiSite}
                      className="no-print absolute right-0 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C] bg-red-50 hover:bg-red-100 border border-red-200 rounded transition-colors cursor-pointer"
                    >
                      Modifier
                    </button>
                  )}
                </div>
                <div
                  ref={epiSiteListContainerRef}
                  className="flex-1 min-h-0 overflow-hidden opacity-45"
                >
                  <div className="flex flex-col">
                    {columns.epiSite.map((p) => (
                      <PersonRow
                        key={p.id}
                        person={p}
                        accentColor="red"
                        tier="site"
                        zoneScale={zoneScale}
                        rowScale={uniformFontSize ? fitState.uniformScale : fitState.epiSiteScale}
                        customPadY={fitState.epiSitePadY}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* COLONNE DROITE : ÉVACUATION SECOURS (encadré vert, Serre-file Orange / Guide Jaune) */}
        <section className="border-[2.5px] border-[#008749] rounded-md flex flex-col min-h-0 bg-white overflow-hidden">
          {/* En-tête Évacuation — hauteur minimale dynamique alignée avec SST et EPI */}
          <div
            style={{ minHeight: `${headerColMinHeight}px` }}
            className="bg-white border-b-2 border-[#008749] px-3 py-1.5 flex items-center gap-2.5 shrink-0"
          >
            <EvacuationPictogram
              sizePx={pictogramSizePx}
              customLogoUrl={settings.evacuationLogoDataUrl}
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-extrabold text-[20px] text-[#006B39] leading-[1.12] uppercase tracking-tight">
                ÉVACUATION SECOURS
              </h2>
              <p className="text-[12.5px] text-slate-700 leading-snug font-medium mt-0.5">
                Coordination de l&apos;évacuation vers le point de rassemblement...
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 px-3 pt-2 pb-2 flex flex-col overflow-hidden gap-2.5">
            {/* Bandeau Zone Active mis en évidence et aligné avec les autres colonnes */}
            <div
              style={{
                fontSize: `${zoneBannerFontSize}px`,
                paddingTop: `${zoneBannerPadY}px`,
                paddingBottom: `${zoneBannerPadY}px`,
              }}
              className="bg-[#008749] text-white font-display font-extrabold uppercase tracking-wider px-3 rounded-sm shadow-xs shrink-0 text-center leading-tight"
            >
              {activeZoneName}
            </div>

            {/* Sous-bloc SERRE-FILE (Couleur ORANGE) */}
            <div
              ref={serreFileListContainerRef}
              className="flex-1 min-h-0 overflow-hidden rounded-md border-[1.5px] border-[#EA580C] bg-[#FFF7ED]/70 px-2.5 py-2"
            >
              <div className="flex items-center gap-2 pb-1.5 mb-1.5 border-b border-[#EA580C]/40">
                <RoleLetterBadge
                  letter="S"
                  sizePx={roleBadgeSizePx}
                  customLogoUrl={settings.serreFileLogoDataUrl}
                />
                <h3 className="font-display font-extrabold text-[13px] text-[#C2410C] uppercase tracking-wide">
                  SERRE-FILE
                </h3>
              </div>
              {columns.evacSerreFile.length > 0 ? (
                <div>
                  {columns.evacSerreFile.map((p) => (
                    <PersonRow
                      key={p.id}
                      person={p}
                      accentColor="orange"
                      tier="primary"
                      zoneScale={zoneScale}
                      rowScale={globalRowScale}
                      customPadY={zoneRowSpacingPx}
                    />
                  ))}
                </div>
              ) : (
                <EmptySectionNotice label="Aucun serre-file dans cette zone" />
              )}
            </div>

            {/* Sous-bloc GUIDE D'ÉVACUATION (Couleur JAUNE) */}
            <div
              ref={guideListContainerRef}
              className="flex-1 min-h-0 overflow-hidden rounded-md border-[1.5px] border-[#CA8A04] bg-[#FEFCE8]/85 px-2.5 py-2"
            >
              <div className="flex items-center gap-2 pb-1.5 mb-1.5 border-b border-[#CA8A04]/45">
                <RoleLetterBadge
                  letter="G"
                  sizePx={roleBadgeSizePx}
                  customLogoUrl={settings.guideLogoDataUrl}
                />
                <h3 className="font-display font-extrabold text-[13px] text-[#A16207] uppercase tracking-wide">
                  GUIDE D&apos;ÉVACUATION
                </h3>
              </div>
              {columns.evacGuide.length > 0 ? (
                <div>
                  {columns.evacGuide.map((p) => (
                    <PersonRow
                      key={p.id}
                      person={p}
                      accentColor="yellow"
                      tier="primary"
                      zoneScale={zoneScale}
                      rowScale={globalRowScale}
                      customPadY={zoneRowSpacingPx}
                    />
                  ))}
                </div>
              ) : (
                <EmptySectionNotice label="Aucun guide d'évacuation dans cette zone" />
              )}
            </div>
          </div>
        </section>
      </main>

      {/* 3. Zone inférieure : 2 encadrés/formes d'appel d'urgence + Logo entreprise */}
      <section className="px-3 pb-2 pt-2 grid grid-cols-3 gap-3 items-stretch shrink-0">
        {settings.emergencyBoxShape === 'stacked' ? (
          <div className="col-span-2 flex flex-col gap-1.5 justify-center">
            {/* Bandeau empilé vert SST */}
            <div className="border-[2px] border-[#008749] bg-[#ECFDF3] rounded-full px-4 py-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-full bg-[#008749] text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-3.5 h-3.5" />
                </div>
                <p className="text-[10.5px] font-semibold text-slate-800 truncate">
                  En l&apos;absence de S.S.T sur site, composez les numéros d&apos;urgence ci-dessous :
                </p>
              </div>
              <div className="flex items-center gap-2 font-display font-extrabold text-[11.5px] text-[#006B39] shrink-0 whitespace-nowrap">
                <span>
                  SAMU : <span className="font-mono-num text-[12.5px]">15</span>
                </span>
                <span className="text-slate-400">/</span>
                <span>
                  POMPIERS : <span className="font-mono-num text-[12.5px]">18</span>
                </span>
                <span className="text-slate-400">/</span>
                <span>
                  URGENCE EUROPÉEN : <span className="font-mono-num text-[12.5px]">112</span>
                </span>
              </div>
            </div>

            {/* Bandeau empilé rouge EPI */}
            <div className="border-[2px] border-[#D91E18] bg-[#FEF2F2] rounded-full px-4 py-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-full bg-[#D91E18] text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-3.5 h-3.5" />
                </div>
                <p className="text-[10.5px] font-semibold text-slate-800 truncate">
                  En l&apos;absence d&apos;E.P.I sur site, composez les numéros d&apos;urgence ci-dessous :
                </p>
              </div>
              <div className="flex items-center gap-2 font-display font-extrabold text-[11.5px] text-[#B91C1C] shrink-0 whitespace-nowrap">
                <span>
                  POMPIERS : <span className="font-mono-num text-[12.5px]">18</span>
                </span>
                <span className="text-slate-400">/</span>
                <span>
                  URGENCE EUROPÉEN : <span className="font-mono-num text-[12.5px]">112</span>
                </span>
              </div>
            </div>
          </div>
        ) : settings.emergencyBoxShape === 'chamfer' ? (
          <>
            {/* Panneau biseauté vert SST */}
            <div
              className="bg-[#008749] p-[2px] flex"
              style={{
                clipPath:
                  'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)',
              }}
            >
              <div
                className="flex-1 bg-[#ECFDF3] px-4 py-2 flex items-center gap-2.5"
                style={{
                  clipPath:
                    'polygon(13px 0, calc(100% - 13px) 0, 100% 13px, 100% calc(100% - 13px), calc(100% - 13px) 100%, 13px 100%, 0 calc(100% - 13px), 0 13px)',
                }}
              >
                <div className="w-8 h-8 rounded-full bg-[#008749] text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                    En l&apos;absence de S.S.T sur site, composez les numéros d&apos;urgence ci-dessous :
                  </p>
                  <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 font-display font-extrabold text-[11px] text-[#006B39]">
                    <span>
                      SAMU : <span className="font-mono-num text-[12px]">15</span>
                    </span>
                    <span className="text-slate-400">/</span>
                    <span>
                      POMPIERS : <span className="font-mono-num text-[12px]">18</span>
                    </span>
                    <span className="text-slate-400">/</span>
                    <span>
                      URGENCE EUROPÉEN : <span className="font-mono-num text-[12px]">112</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Panneau biseauté rouge EPI */}
            <div
              className="bg-[#D91E18] p-[2px] flex"
              style={{
                clipPath:
                  'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)',
              }}
            >
              <div
                className="flex-1 bg-[#FEF2F2] px-4 py-2 flex items-center gap-2.5"
                style={{
                  clipPath:
                    'polygon(13px 0, calc(100% - 13px) 0, 100% 13px, 100% calc(100% - 13px), calc(100% - 13px) 100%, 13px 100%, 0 calc(100% - 13px), 0 13px)',
                }}
              >
                <div className="w-8 h-8 rounded-full bg-[#D91E18] text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                    En l&apos;absence d&apos;E.P.I sur site, composez les numéros d&apos;urgence ci-dessous :
                  </p>
                  <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 font-display font-extrabold text-[11px] text-[#B91C1C]">
                    <span>
                      POMPIERS : <span className="font-mono-num text-[12px]">18</span>
                    </span>
                    <span className="text-slate-400">/</span>
                    <span>
                      URGENCE EUROPÉEN : <span className="font-mono-num text-[12px]">112</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Forme asymétrique (rectangulaire à gauche, arrondie à droite) ou Encadré classique ('rounded') vert SST */}
            <div
              className={`border-[2px] border-[#008749] bg-[#ECFDF3] py-2 flex items-center gap-2.5 ${
                settings.emergencyBoxShape === 'rounded'
                  ? 'rounded-xl px-4'
                  : 'rounded-l-none rounded-r-full pl-3.5 pr-6'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-[#008749] text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                  En l&apos;absence de S.S.T sur site, composez les numéros d&apos;urgence ci-dessous :
                </p>
                <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 font-display font-extrabold text-[11px] text-[#006B39]">
                  <span>
                    SAMU : <span className="font-mono-num text-[12px]">15</span>
                  </span>
                  <span className="text-slate-400">/</span>
                  <span>
                    POMPIERS : <span className="font-mono-num text-[12px]">18</span>
                  </span>
                  <span className="text-slate-400">/</span>
                  <span>
                    URGENCE EUROPÉEN : <span className="font-mono-num text-[12px]">112</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Forme asymétrique (arrondie à gauche, rectangulaire à droite) ou Encadré classique ('rounded') rouge EPI */}
            <div
              className={`border-[2px] border-[#D91E18] bg-[#FEF2F2] py-2 flex items-center gap-2.5 ${
                settings.emergencyBoxShape === 'rounded'
                  ? 'rounded-xl px-4'
                  : 'rounded-l-full rounded-r-none pl-5 pr-3.5'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-[#D91E18] text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                  En l&apos;absence d&apos;E.P.I sur site, composez les numéros d&apos;urgence ci-dessous :
                </p>
                <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 font-display font-extrabold text-[11px] text-[#B91C1C]">
                  <span>
                    POMPIERS : <span className="font-mono-num text-[12px]">18</span>
                  </span>
                  <span className="text-slate-400">/</span>
                  <span>
                    URGENCE EUROPÉEN : <span className="font-mono-num text-[12px]">112</span>
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Emplacement logo entreprise sous la colonne Évacuation */}
        <div className="border border-slate-300 rounded-xl bg-white px-3 py-1.5 flex items-center justify-center relative group overflow-hidden">
          {settings.companyLogoDataUrl ? (
            <img
              src={settings.companyLogoDataUrl}
              alt={settings.companyName || 'Logo entreprise'}
              style={{ height: `${companyLogoSizePx}px`, width: 'auto', maxWidth: '100%' }}
              className="object-contain"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="text-center">
              <p className="font-display font-extrabold text-[14px] tracking-wider text-slate-700 uppercase">
                {settings.companyName || 'LOGO ENTREPRISE'}
              </p>
              <p className="no-print text-[10px] text-slate-400 mt-0.5">
                Emplacement logo (ex. Cordon Group)
              </p>
            </div>
          )}

          {onRequestLogoUpload && (
            <button
              type="button"
              onClick={onRequestLogoUpload}
              className="no-print absolute inset-0 bg-slate-900/65 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="Importer ou modifier le logo de l'entreprise"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{settings.companyLogoDataUrl ? 'Changer le logo' : 'Importer un logo'}</span>
            </button>
          )}
        </div>
      </section>

      {/* 4. Bandeau de pied de page rouge obligatoire */}
      <footer className="bg-[#D91E18] text-white px-4 py-2 flex items-center justify-between gap-4 shrink-0">
        <p className="text-[12px] font-semibold tracking-wide whitespace-nowrap">
          Ce document est soumis à la politique de confidentialité :{' '}
          <span className="text-[#a2c516] font-extrabold">interne</span>
        </p>
        <p className="text-[12px] font-bold font-mono-num whitespace-nowrap">
          Mise à jour : {settings.lastUpdatedDate}
        </p>
      </footer>
    </div>
  );
};
