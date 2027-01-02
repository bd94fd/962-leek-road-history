import { describe, expect, it } from 'vitest';
import limeKilnIncidents from '../data/limeKilnIncidents.json';
import { LIME_KILN_SUMMARY } from '../data/limeKilnSummary';

describe('Lime Kiln Junction incremental research pass (1 January 2027)', () => {
  it('recomputes headline totals, reliability tiers, and council studies accurately', () => {
    expect(limeKilnIncidents.lastResearchedDate).toBe('2027-01-02');
    expect(limeKilnIncidents.summary.documentedIncidents).toBe(280);
    expect(limeKilnIncidents.incidents).toHaveLength(280);
    expect(limeKilnIncidents.summary.stats19Incidents).toBe(268);
    expect(limeKilnIncidents.summary.nonStats19Incidents).toBe(12);
    expect(limeKilnIncidents.summary.byReliabilityTier.corroborated_press).toBe(12);
    expect(limeKilnIncidents.summary.byReliabilityTier.unverified_lead).toBe(0);
    expect(limeKilnIncidents.summary.unverifiedLeads).toBe(0);
    expect(limeKilnIncidents.summary.totalCasualties).toBe(442);
    expect(limeKilnIncidents.councilStudies).toHaveLength(21);
  });

  it('inserts the 4 net-new corroborated_press incidents once each in chronological order', () => {
    const newIds = [
      'lkj-press-2020-02-20',
      'lkj-press-2023-08-31',
      'lkj-press-2024-01-23',
      'lkj-press-2024-07-04',
    ] as const;

    for (const id of newIds) {
      const matches = limeKilnIncidents.incidents.filter((inc) => inc.id === id);
      expect(matches).toHaveLength(1);
      expect(matches[0].reliabilityTier).toBe('corroborated_press');
    }

    const aug2023 = limeKilnIncidents.incidents.find((inc) => inc.id === 'lkj-press-2023-08-31');
    expect(aug2023?.severity).toBe('slight');
    expect(aug2023?.casualties).toBe(2);
    expect(aug2023?.evidence).toHaveLength(2);

    const jan2024 = limeKilnIncidents.incidents.find((inc) => inc.id === 'lkj-press-2024-01-23');
    expect(jan2024?.lightCondition).toBe('darkness');

    for (let i = 1; i < limeKilnIncidents.incidents.length; i += 1) {
      expect(limeKilnIncidents.incidents[i].date >= limeKilnIncidents.incidents[i - 1].date).toBe(
        true
      );
    }
  });

  it('attaches corroborating press/court evidence to existing events without double-counting', () => {
    const may2026 = limeKilnIncidents.incidents.filter(
      (inc) => inc.stats19CollisionIndex === '2026211756401'
    );
    expect(may2026).toHaveLength(1);
    expect(may2026[0].date).toBe('2026-05-27');
    expect(
      may2026[0].evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/car-left-looking-like-latest-10991066'
      )
    ).toBe(true);
    expect(limeKilnIncidents.incidents.filter((inc) => inc.date === '2026-05-30')).toHaveLength(0);

    const jun2026 = limeKilnIncidents.incidents.filter((inc) => inc.id === 'lkj-press-2026-06-20');
    expect(jun2026).toHaveLength(1);
    expect(jun2026[0].evidence).toHaveLength(4);
    const junUrls = new Set(jun2026[0].evidence.map((ev) => ev.url));
    expect(
      junUrls.has(
        'https://stokesentinel.co.uk/news/stoke-on-trent-news/two-casualties-latest-lime-kiln-11025080'
      )
    ).toBe(true);
    expect(
      junUrls.has('https://www.stokesentinel.co.uk/live-updates-latest-lime-kiln-11022937')
    ).toBe(true);
    expect(
      junUrls.has(
        'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/three-police-cars-ambulance-stoke-11022952'
      )
    ).toBe(true);
    expect(
      junUrls.has(
        'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/police-name-lime-kiln-lights-11026018'
      )
    ).toBe(true);

    const dec2026 = limeKilnIncidents.incidents.filter((inc) => inc.id === 'lkj-lead-2026-12-31');
    expect(dec2026).toHaveLength(1);
    expect(dec2026[0].reliabilityTier).toBe('corroborated_press');
    expect(dec2026[0].severity).toBe('slight');
    expect(dec2026[0].casualties).toBe(2);
    expect(dec2026[0].time).toBe('12:07');
    expect(
      dec2026[0].evidence.some(
        (ev) =>
          ev.url ===
            'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/ambulance-999-call-lime-kiln-11298412' &&
          ev.reliabilityTier === 'corroborated_press'
      )
    ).toBe(true);
    expect(
      dec2026[0].evidence.some(
        (ev) =>
          ev.url === 'https://uk.news.yahoo.com/ambulance-999-call-lime-kiln-141331909.html' &&
          ev.reliabilityTier === 'corroborated_press'
      )
    ).toBe(true);

    const dec2023 = limeKilnIncidents.incidents.find((inc) => inc.id === 'lkj-press-2023-12-31');
    expect(dec2023?.time).toBe('09:00');
    expect(dec2023?.lightCondition).toBe('daylight');
    expect(dec2023?.evidence).toHaveLength(3);
    expect(
      dec2023?.evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/live-police-paramedics-firefighters-called-9005684'
      )
    ).toBe(true);
    expect(
      dec2023?.evidence.some(
        (ev) =>
          ev.url ===
            'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/paramedics-treat-two-drivers-latest-9007955' &&
          ev.publishedDate === '2024-01-02' &&
          ev.reliabilityTier === 'corroborated_press'
      )
    ).toBe(true);
  });

  it('attaches direct press URLs to nearbyApproachContext and adds 3 council studies', () => {
    const oct2024 = limeKilnIncidents.nearbyApproachContext.find(
      (item) => item.id === 'lkj-excluded-2024-10-02'
    );
    expect(
      oct2024?.evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/driver-battered-lime-kiln-lights-9601514'
      )
    ).toBe(true);
    expect(
      oct2024?.evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/road-rage-driver-rams-merc-11018510'
      )
    ).toBe(true);

    const apr2025 = limeKilnIncidents.nearbyApproachContext.find(
      (item) => item.id === 'lkj-excluded-2025-04-08'
    );
    expect(
      apr2025?.evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/biker-suffers-potentially-serious-injuries-10094775'
      )
    ).toBe(true);

    const mar2026 = limeKilnIncidents.nearbyApproachContext.find(
      (item) => item.id === 'lkj-excluded-2026-03-12'
    );
    expect(
      mar2026?.evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/live-updates-police-firefighters-serious-10864667'
      )
    ).toBe(true);

    const studyIds = new Set(limeKilnIncidents.councilStudies.map((s) => s.id));
    expect(studyIds.has('study-red-light-cameras-2024-2025')).toBe(true);
    expect(studyIds.has('study-mitchell-high-planning-2026')).toBe(true);
    expect(studyIds.has('study-local-plan-roads-2026')).toBe(true);
    expect(studyIds.has('study-red-light-cameras-review-2024')).toBe(true);
    expect(studyIds.has('study-scoot7-camera-update-2024')).toBe(true);
    for (const newStudyId of [
      'study-tcf-tranche2-sobc-2020',
      'study-vlr-soc-2022',
      'study-transport-strategy-2022-2031',
      'study-ep-plan-2023',
      'study-bsip-2024-v4',
      'study-transport-vision-2026-2040',
      'study-local-plan-ics-2025',
      'study-amr-5yhls-2025',
      'study-idp-2026',
      'study-vch-staffs-vol8-1963',
      'study-local-plan-reg19-cabinet-2026',
    ]) {
      expect(studyIds.has(newStudyId)).toBe(true);
    }

    const mitchellStudy = limeKilnIncidents.councilStudies.find(
      (s) => s.id === 'study-mitchell-high-planning-2026'
    );
    expect(mitchellStudy?.reliabilityTier).toBe('official');
    expect(mitchellStudy?.date).toBe('2026-11-25');
    expect(mitchellStudy?.url).toBe('https://moderngov.stoke.gov.uk/mgconvert2pdf.aspx?id=185048');
    expect(mitchellStudy?.keyFindings).toContain('67351/OUT');
    expect(mitchellStudy?.keyFindings).toContain('no-immediate-plan-tackle-lime-11255326');

    const reg19Study = limeKilnIncidents.councilStudies.find(
      (s) => s.id === 'study-local-plan-reg19-cabinet-2026'
    );
    expect(reg19Study?.reliabilityTier).toBe('official');
    expect(reg19Study?.date).toBe('2026-12-08');
    expect(reg19Study?.url).toBe('https://moderngov.stoke.gov.uk/mgconvert2pdf.aspx?id=185068');

    const scoot7UpdateStudy = limeKilnIncidents.councilStudies.find(
      (s) => s.id === 'study-scoot7-camera-update-2024'
    );
    expect(scoot7UpdateStudy?.keyFindings).toContain('council-issues-lime-kiln-lights-9755342');

    const oct2025Approach = limeKilnIncidents.nearbyApproachContext.find(
      (item) => item.id === 'lkj-excluded-2025-10-14'
    );
    expect(
      oct2025Approach?.evidence.some(
        (ev) =>
          ev.url ===
          'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/driver-dodges-life-changing-injuries-10579461'
      )
    ).toBe(true);

    const mellorLetter = limeKilnIncidents.communityDiscussions.find(
      (d) => d.id === 'comm-sentinel-letter-2023-12-29'
    );
    expect(mellorLetter?.url).toBe(
      'https://www.stokesentinel.co.uk/news/stoke-on-trent-news/driver-install-cameras-lime-kiln-8893349'
    );
    expect(mellorLetter?.reliabilityTier).toBe('eyewitness_social');

    const expectedCrashviewIds = [
      '2015215000660',
      '2015210027830',
      '2015210030904',
      '2016210042893',
      '2016210055125',
      '2016210135152',
      '2017210170716',
      '2018210307862',
      '2019210864352',
      '2019210881548',
      '2019210896546',
      '2020210985354',
      '2022211249763',
      '2023211367744',
      '2025211550417',
      '2025211575490',
      '2025211684587',
    ];
    for (const collisionIdx of expectedCrashviewIds) {
      const inc = limeKilnIncidents.incidents.find((i) => i.id === `lkj-stats19-${collisionIdx}`);
      expect(
        inc?.evidence.some(
          (ev) =>
            ev.type === 'crashview' &&
            ev.url === `https://crashview.co.uk/accident/${collisionIdx}` &&
            ev.reliabilityTier === 'official'
        )
      ).toBe(true);
    }
  });

  it('keeps LIME_KILN_SUMMARY synchronized with limeKilnIncidents.json', () => {
    expect(LIME_KILN_SUMMARY.lastResearchedDate).toBe('2027-01-02');
    expect(LIME_KILN_SUMMARY.lastResearchedDate).toBe(limeKilnIncidents.lastResearchedDate);
    expect(LIME_KILN_SUMMARY.lastResearchedLabel).toBe('2 January 2027');
    expect(LIME_KILN_SUMMARY.documentedIncidents).toBe(
      limeKilnIncidents.summary.documentedIncidents
    );
    expect(LIME_KILN_SUMMARY.corroboratedPressIncidents).toBe(
      limeKilnIncidents.summary.byReliabilityTier.corroborated_press
    );
    expect(LIME_KILN_SUMMARY.unverifiedLeads).toBe(limeKilnIncidents.summary.unverifiedLeads);
  });
});
