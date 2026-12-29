const labels = {
  Food:'Makanan', 'Vet care':'Rawatan veterinar', 'Foster care':'Jagaan sementara',
  Stable:'Stabil', Shifted:'Berubah', Flat:'Tiada perubahan', Adverse:'Negatif', 'No effect':'Tiada kesan',
  'Gift matched.':'Padanan direkodkan.', 'Reversed. Credit restored.':'Padanan dibatalkan. Kredit penaja dikembalikan.',
  'New round started.':'Pusingan baharu dimulakan.',
  'Balance changed. Review before retrying.':'Baki berubah. Semak sebelum mencuba lagi.',
  'Already reversed or unknown reference.':'Rujukan tidak diketahui atau sudah dibatalkan.',
  'Invalid rehearsal reference.':'Rujukan simulasi tidak sah.',
  'Sponsor paused.':'Penaja menghentikan padanan buat sementara waktu.',
  'Duplicate blocked. This reference was used.':'Rujukan ini sudah digunakan. Pilih nombor lain untuk padanan baharu.',
  'Budget exhausted.':'Bajet telah habis.',
  'High activity. Wait ten seconds or close the round.':'Tunggu sepuluh saat atau tutup pusingan.',
  'Invalid action.':'Tindakan tidak sah.',
  'Session changed. Please refresh.':'Sesi berubah. Muat semula halaman.',
  'Ledger unavailable. Reload before trying again.':'Lejar tidak tersedia. Muat semula halaman dan cuba lagi.'
}
export const display = (text,ms) => !ms ? text : labels[text] ?? 'Tindakan tidak berjaya. Muat semula halaman dan semak rekod.'
