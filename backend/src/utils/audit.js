export async function catat(db, userId, aksi, bookingId = null, keterangan = null) {
  await db.query('INSERT INTO audit_log (user_id, aksi, booking_id, keterangan) VALUES (?,?,?,?)',
    [userId, aksi, bookingId, keterangan]);
}
