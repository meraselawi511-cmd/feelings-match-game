import { useMemo, useState } from 'react';
import { levels, type Emotion } from '../journey-data';
import type { Progress } from '../journey-progress';
import './parent-report.css';

type Props = { locale: 'ar' | 'en'; progress: Progress };
type ReportStatus = 'mastered' | 'practice' | 'new';
type EmotionSummary = {
  id: Emotion;
  ar: string;
  en: string;
  icon: string;
  attempts: number;
  average: number;
  status: ReportStatus;
};

const emotionLabels: Record<Emotion, { ar: string; en: string; icon: string }> = {
  happy: { ar: 'السعادة', en: 'Happy', icon: '😊' },
  sad: { ar: 'الحزن', en: 'Sad', icon: '😢' },
  angry: { ar: 'الغضب', en: 'Angry', icon: '😠' },
  scared: { ar: 'الخوف', en: 'Scared', icon: '😨' },
  tired: { ar: 'التعب', en: 'Tired', icon: '😴' },
  shy: { ar: 'الخجل', en: 'Shy', icon: '☺️' },
  surprised: { ar: 'الدهشة', en: 'Surprised', icon: '😮' },
  hungry: { ar: 'الجوع', en: 'Hungry', icon: '😋' },
};

const copy = {
  ar: {
    title: 'تقرير رحلة المشاعر',
    subtitle: 'نظرة لطيفة على التدرّب حتى الآن',
    note: 'تعكس التقييمات التدريب في اللعبة فقط، وليست تشخيصًا أو تقييمًا سريريًا.',
    mastered: 'يتقنها بالتدريب',
    practice: 'تحتاج إلى مزيد من التدريب',
    new: 'لم تُستكشف بعد',
    countEmotions: 'مشاعر',
    attempts: 'محاولات مُقيّمة',
    average: 'متوسط النجوم',
    noAttempts: 'لم تُسجّل محاولات بعد',
    attempt: 'محاولة',
    attemptsPlural: 'محاولات',
    download: 'تنزيل التقرير PNG',
    share: 'مشاركة عبر واتساب',
    busy: 'جارٍ تجهيز التقرير…',
    downloadError: 'تعذّر إنشاء الصورة. يرجى المحاولة مرة أخرى.',
    shared: 'تم فتح خيارات المشاركة. اختر واتساب إذا كان متاحًا.',
    cancelled: 'أُلغيت المشاركة. لم يتم إرسال أي شيء.',
    fallback: 'تم تنزيل صورة التقرير. أرفقها بنفسك في واتساب قبل الإرسال.',
    popupBlocked: 'تم تنزيل الصورة. افتح واتساب من الرابط وأرفق الصورة يدويًا.',
    shareError: 'تعذّرت المشاركة. يمكنك تنزيل الصورة ثم إرفاقها يدويًا.',
    openWhatsApp: 'فتح واتساب',
    reportDate: 'تاريخ التقرير',
    imageTitle: 'تقرير المشاعر · Feelings report',
    progress: 'التقدم في المشاعر',
    ratingKey: 'من ٣ نجوم',
  },
  en: {
    title: 'Feelings journey report',
    subtitle: 'A gentle snapshot of practice so far',
    note: 'Game ratings show practice in this game only; they are not a diagnosis or clinical assessment.',
    mastered: 'Practiced with confidence',
    practice: 'More practice',
    new: 'Not yet explored',
    countEmotions: 'feelings',
    attempts: 'rated attempts',
    average: 'average stars',
    noAttempts: 'No rated attempts yet',
    attempt: 'attempt',
    attemptsPlural: 'attempts',
    download: 'Download PNG',
    share: 'Share to WhatsApp',
    busy: 'Preparing your report…',
    downloadError: 'Could not create the image. Please try again.',
    shared: 'Share options opened. Choose WhatsApp if available.',
    cancelled: 'Sharing was cancelled. Nothing was sent.',
    fallback: 'The report image was downloaded. Attach it yourself in WhatsApp before sending.',
    popupBlocked: 'The image was downloaded. Open WhatsApp from the link and attach it yourself.',
    shareError: 'Sharing failed. Download the image and attach it yourself instead.',
    openWhatsApp: 'Open WhatsApp',
    reportDate: 'Report date',
    imageTitle: 'Feelings report · تقرير المشاعر',
    progress: 'Feelings practice',
    ratingKey: 'out of 3 stars',
  },
} as const;

const dateForLocale = (locale: 'ar' | 'en') => new Intl.DateTimeFormat(locale, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}).format(new Date());

function summarize(progress: Progress): EmotionSummary[] {
  const collected: Record<Emotion, number[]> = {
    happy: [], sad: [], angry: [], scared: [], tired: [], shy: [], surprised: [], hungry: [],
  };

  levels.slice(0, 3).forEach((level, levelIndex) => {
    level.questions.forEach((question, questionIndex) => {
      const emotion = question.answer as Emotion;
      if (!Object.hasOwn(collected, emotion)) return;
      const rating = progress.ratings[`${levelIndex + 1}-${questionIndex + 1}`];
      if (rating) collected[emotion].push(rating);
    });
  });

  return (Object.keys(emotionLabels) as Emotion[]).map((id) => {
    const ratings = collected[id];
    const average = ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : 0;
    return {
      id,
      ...emotionLabels[id],
      attempts: ratings.length,
      average,
      status: ratings.length >= 2 && average >= 2.5 ? 'mastered' : ratings.length ? 'practice' : 'new',
    };
  });
}

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
};

async function makeReportImage(
  locale: 'ar' | 'en',
  report: EmotionSummary[],
  counts: Record<ReportStatus, number>,
  attemptsTotal: number,
) {
  await document.fonts.ready;
  await Promise.allSettled([
    document.fonts.load('700 28px Cairo'),
    document.fonts.load('700 28px Nunito'),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1510;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable');
  const textDir: CanvasDirection = locale === 'ar' ? 'rtl' : 'ltr';

  const gradient = ctx.createLinearGradient(0, 0, 1200, 1510);
  gradient.addColorStop(0, '#f1fbf5');
  gradient.addColorStop(1, '#fff1e2');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#d9f2e6';
  ctx.beginPath();
  ctx.arc(1080, 65, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe1c8';
  ctx.beginPath();
  ctx.arc(45, 1370, 190, 0, Math.PI * 2);
  ctx.fill();

  ctx.direction = textDir;
  ctx.textAlign = locale === 'ar' ? 'right' : 'left';
  const x = locale === 'ar' ? 1100 : 100;
  ctx.fillStyle = '#2c3e50';
  ctx.font = '800 48px Cairo, Nunito, sans-serif';
  ctx.fillText(locale === 'ar' ? 'تقرير رحلة المشاعر' : 'Feelings journey report', x, 100, 1000);
  ctx.font = '600 25px Cairo, Nunito, sans-serif';
  ctx.fillStyle = '#54716f';
  ctx.fillText(locale === 'ar' ? 'A gentle snapshot of practice so far' : 'نظرة لطيفة على التدرّب حتى الآن', x, 148, 1000);
  ctx.font = '600 22px Cairo, Nunito, sans-serif';
  ctx.fillStyle = '#64767a';
  ctx.fillText(`${locale === 'ar' ? 'تاريخ التقرير' : 'Report date'}: ${dateForLocale(locale)}`, x, 190, 1000);

  const summaryItems: { key: ReportStatus; color: string; label: string }[] = [
    { key: 'mastered', color: '#d9f3e7', label: locale === 'ar' ? 'يتقنها بالتدريب' : 'Practiced with confidence' },
    { key: 'practice', color: '#ffead9', label: locale === 'ar' ? 'تحتاج إلى مزيد من التدريب' : 'More practice' },
    { key: 'new', color: '#e9e8fb', label: locale === 'ar' ? 'لم تُستكشف بعد' : 'Not yet explored' },
  ];
  const summaryWidth = 310;
  const summaryGap = 24;
  summaryItems.forEach((item, index) => {
    const left = 100 + index * (summaryWidth + summaryGap);
    ctx.fillStyle = item.color;
    roundRect(ctx, left, 225, summaryWidth, 118, 22);
    ctx.fill();
    ctx.direction = textDir;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2c3e50';
    ctx.font = '800 42px Cairo, Nunito, sans-serif';
    ctx.fillText(String(counts[item.key]), left + summaryWidth / 2, 278);
    ctx.font = '700 20px Cairo, Nunito, sans-serif';
    ctx.fillText(item.label, left + summaryWidth / 2, 318, summaryWidth - 24);
  });

  const left = 100;
  const cardGap = 20;
  const cardWidth = 490;
  const cardHeight = 205;
  report.forEach((emotion, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const cardX = left + col * (cardWidth + cardGap);
    const cardY = 375 + row * (cardHeight + 18);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, cardX, cardY, cardWidth, cardHeight, 24);
    ctx.fill();
    ctx.strokeStyle = '#e2eee8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.direction = textDir;
    ctx.textAlign = locale === 'ar' ? 'right' : 'left';
    const labelX = locale === 'ar' ? cardX + cardWidth - 30 : cardX + 30;
    ctx.font = '42px sans-serif';
    ctx.fillText(emotion.icon, labelX, cardY + 63);
    ctx.fillStyle = '#2c3e50';
    ctx.font = '800 25px Cairo, Nunito, sans-serif';
    ctx.fillText(`${emotion.ar} · ${emotion.en}`, labelX, cardY + 105, cardWidth - 58);
    ctx.font = '700 19px Cairo, Nunito, sans-serif';
    ctx.fillStyle = emotion.status === 'mastered' ? '#397c65' : emotion.status === 'practice' ? '#9b6947' : '#666488';
    const statusText = emotion.status === 'mastered'
      ? (locale === 'ar' ? 'يتقنها بالتدريب · Practiced with confidence' : 'Practiced with confidence · يتقنها بالتدريب')
      : emotion.status === 'practice'
        ? (locale === 'ar' ? 'تحتاج إلى مزيد من التدريب · More practice' : 'More practice · تحتاج إلى مزيد من التدريب')
        : (locale === 'ar' ? 'لم تُستكشف بعد · Not yet explored' : 'Not yet explored · لم تُستكشف بعد');
    ctx.fillText(statusText, labelX, cardY + 143, cardWidth - 58);
    ctx.fillStyle = '#667b80';
    ctx.font = '600 18px Cairo, Nunito, sans-serif';
    const stats = emotion.attempts
      ? `${emotion.attempts} ${emotion.attempts === 1 ? (locale === 'ar' ? 'محاولة' : 'attempt') : (locale === 'ar' ? 'محاولات' : 'attempts')} · ${emotion.average.toFixed(1)} ★ / 3`
      : (locale === 'ar' ? 'لم تُسجّل محاولات بعد · No rated attempts yet' : 'No rated attempts yet · لم تُسجّل محاولات بعد');
    ctx.fillText(stats, labelX, cardY + 177, cardWidth - 58);
  });

  const footerY = 1287;
  ctx.fillStyle = '#fff8ee';
  roundRect(ctx, 100, footerY, 1000, 120, 22);
  ctx.fill();
  ctx.direction = textDir;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4e666c';
  ctx.font = '700 19px Cairo, Nunito, sans-serif';
  ctx.fillText(
    locale === 'ar'
      ? 'تعكس التقييمات التدريب في اللعبة فقط، وليست تشخيصًا أو تقييمًا سريريًا.'
      : 'Game ratings show practice in this game only; they are not a diagnosis or clinical assessment.',
    600, footerY + 48, 940,
  );
  ctx.font = '600 17px Cairo, Nunito, sans-serif';
  ctx.fillText(`${attemptsTotal} ${locale === 'ar' ? 'محاولة مُقيّمة' : 'rated attempts'}`, 600, footerY + 86);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not encode report image')), 'image/png');
  });
}

export default function ParentReportCard({ locale, progress }: Props) {
  const en = locale === 'en';
  const text = copy[locale];
  const [status, setStatus] = useState('');
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const report = useMemo(() => summarize(progress), [progress]);
  const counts = useMemo(() => report.reduce<Record<ReportStatus, number>>((result, emotion) => {
    result[emotion.status] += 1;
    return result;
  }, { mastered: 0, practice: 0, new: 0 }), [report]);
  const attemptsTotal = report.reduce((sum, emotion) => sum + emotion.attempts, 0);
  const date = dateForLocale(locale);
  const summaryText = en
    ? `Feelings practice report: ${counts.mastered} practiced with confidence, ${counts.practice} for more practice, ${counts.new} not yet explored. ${attemptsTotal} rated attempts. Practice feedback only, not a diagnosis.`
    : `تقرير التدرّب على المشاعر: ${counts.mastered} بالتدريب، ${counts.practice} لمزيد من التدريب، ${counts.new} لم تُستكشف بعد. ${attemptsTotal} محاولة مُقيّمة. هذا تدريب وليس تشخيصًا.`;

  const createBlob = () => makeReportImage(locale, report, counts, attemptsTotal);

  const downloadBlob = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `feelings-practice-report-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const download = async () => {
    setBusy(true);
    setStatus('');
    setWhatsAppUrl('');
    try {
      downloadBlob(await createBlob());
    } catch {
      setStatus(text.downloadError);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    setBusy(true);
    setStatus('');
    setWhatsAppUrl('');
    try {
      const blob = await createBlob();
      const file = new File([blob], `feelings-practice-report-${new Date().toISOString().slice(0, 10)}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ title: text.imageTitle, text: summaryText, files: [file] });
          setStatus(text.shared);
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') setStatus(text.cancelled);
          else setStatus(text.shareError);
        }
        return;
      }

      downloadBlob(blob);
      const url = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
      setWhatsAppUrl(url);
      const opened = window.open(url, '_blank');
      if (opened) opened.opener = null;
      setStatus(opened ? text.fallback : text.popupBlocked);
    } catch {
      setStatus(text.shareError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="parent-report" dir={en ? 'ltr' : 'rtl'} aria-labelledby="parent-report-title">
      <div className="parent-report__heading">
        <div>
          <span className="parent-report__eyebrow" aria-hidden="true">✦ {text.progress}</span>
          <h2 id="parent-report-title">{text.title}</h2>
          <p>{text.subtitle}</p>
        </div>
        <div className="parent-report__date">
          <span>{text.reportDate}</span>
          <strong>{date}</strong>
        </div>
      </div>

      <div className="parent-report__counts" aria-label={en ? 'Summary counts' : 'ملخص الأعداد'}>
        {([
          ['mastered', '🌟', text.mastered],
          ['practice', '🌱', text.practice],
          ['new', '🪁', text.new],
        ] as const).map(([key, icon, label]) => (
          <div className={`parent-report__count parent-report__count--${key}`} key={key}>
            <span aria-hidden="true">{icon}</span>
            <strong aria-label={`${counts[key]} ${text.countEmotions}`}>{counts[key]}</strong>
            <small>{label}</small>
          </div>
        ))}
      </div>

      <div className="parent-report__list" aria-label={en ? 'Emotion practice summary' : 'ملخص التدريب على المشاعر'}>
        {report.map((emotion) => {
          const category = emotion.status === 'mastered' ? text.mastered : emotion.status === 'practice' ? text.practice : text.new;
          return (
            <article className={`parent-report__emotion parent-report__emotion--${emotion.status}`} key={emotion.id}
              aria-label={`${en ? emotion.en : emotion.ar}: ${category}, ${emotion.attempts} ${emotion.attempts === 1 ? text.attempt : text.attemptsPlural}`}>
              <span className="parent-report__icon" aria-hidden="true">{emotion.icon}</span>
              <div className="parent-report__emotion-copy">
                <h3>{en ? emotion.en : emotion.ar}</h3>
                <span className="parent-report__category">{category}</span>
                <span className="parent-report__stats">
                  {emotion.attempts
                    ? `${emotion.attempts} ${emotion.attempts === 1 ? text.attempt : text.attemptsPlural} · ${emotion.average.toFixed(1)} ★ ${text.ratingKey}`
                    : text.noAttempts}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="parent-report__disclaimer">💛 {text.note}</p>
      <div className="parent-report__actions">
        <button className="parent-report__button parent-report__button--download" type="button" onClick={download} disabled={busy}>
          {busy ? text.busy : `⬇ ${text.download}`}
        </button>
        <button className="parent-report__button parent-report__button--share" type="button" onClick={share} disabled={busy}>
          {busy ? text.busy : `💬 ${text.share}`}
        </button>
      </div>
      {status && <p className="parent-report__status" role="status" aria-live="polite">
        {status}{whatsAppUrl && <a href={whatsAppUrl} target="_blank" rel="noreferrer">{text.openWhatsApp}</a>}
      </p>}
    </section>
  );
}