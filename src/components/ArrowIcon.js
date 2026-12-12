export default function ArrowIcon({ direction = 'diagonal' }) {
  const paths = {
    diagonal: 'M6 18 18 6M6 6h12v12',
    up: 'M12 20V4m-7 7 7-7 7 7',
    down: 'M12 4v16m-7-7 7 7 7-7',
  };
  return <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[direction] || paths.diagonal}/></svg>;
}
