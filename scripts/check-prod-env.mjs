if (process.env.NEXT_PUBLIC_PICKS_PREVIEW) {
  console.error(
    'ERROR: NEXT_PUBLIC_PICKS_PREVIEW must not be set during production `npm run build`.',
  );
  process.exit(1);
}
