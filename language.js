const labels = {
  Food:'Makanan', 'Vet care':'Rawatan veterinar', 'Foster care':'Jagaan sementara',
  Stable:'Stabil', Shifted:'Berubah', Flat:'Mendatar', Adverse:'Negatif', 'No effect':'Tiada kesan',
  'Gift matched.':'Padanan direkod.', 'Reversed. Credit restored.':'Kredit dipulangkan.',
  'New round started.':'Pusingan baharu dimulakan.',
  'Balance changed. Review before retrying.':'Baki berubah. Semak sebelum mencuba lagi.',
  'Already reversed or unknown reference.':'Rujukan tidak diketahui atau sudah dibatalkan.',
  'Invalid rehearsal reference.':'Rujukan simulasi tidak sah.',
  'Sponsor paused.':'Padanan penaja dijeda.',
  'Duplicate blocked. This reference was used.':'Rujukan ini sudah digunakan. Padanan berganda disekat.',
  'Budget exhausted.':'Bajet habis.',
  'High activity. Wait ten seconds or close the round.':'Tunggu sepuluh saat atau tutup pusingan.',
  'Invalid action.':'Tindakan tidak sah.',
  'Session changed. Please refresh.':'Sesi berubah. Muat semula halaman.',
  'Ledger unavailable. Reload before trying again.':'Lejar tidak tersedia. Muat semula halaman dan cuba lagi.'
}
export const display = (text,ms) => !ms ? text : labels[text] ?? 'Tindakan gagal. Muat semula halaman dan semak lejar.'
