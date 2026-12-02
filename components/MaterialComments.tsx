"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type Row = { id: string; material_id: string; body: string; created_at: string; admin_reply?: string | null };
export default function MaterialComments({ materialId, materials }: { materialId?: string; materials?: {id: string; title: string}[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(20);
  const [version, refresh] = useState(0);
  const [editingReply, setEditingReply] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    let q = supabase.from("material_comments").select("*").order("created_at", {ascending:false}).order("id").limit(limit+1);
    if (materialId) q = q.eq("material_id", materialId);
    q.then(({data,error}) => {
      if (!active) return;
      setRows(data ?? []);
      setMessage(error ? "댓글을 불러오지 못했습니다." : "");
      setLoading(false);
    });
    return () => { active = false; };
  }, [materialId, limit, version]);

  async function change(id?: string) {
    if (busy || (id ? !window.confirm("이 댓글을 삭제할까요?") : !materialId || !draft.trim())) return;
    setBusy(true);
    try {
      const result = id ? await supabase.from("material_comments").delete().eq("id", id).select("id").single()
        : await supabase.from("material_comments").insert({material_id:materialId, body:draft.trim()});
      if (result.error) throw result.error;
      if (!id) setDraft("");
      refresh(n => n+1);
    } catch { setMessage("댓글 처리에 실패했습니다. 다시 시도해주세요."); }
    finally { setBusy(false); }
  }
  async function saveReply(id: string, remove = false) {
    if (busy || (!remove && !replyDraft.trim()) || (remove && !window.confirm("관리자 답글을 삭제할까요?"))) return;
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.from("material_comments")
        .update({ admin_reply: remove ? null : replyDraft.trim() }).eq("id", id).select("id").single();
      if (error) throw error;
      setEditingReply(null);
      setReplyDraft("");
      refresh(n => n + 1);
    } catch { setMessage("답글 저장에 실패했습니다. 관리자 권한과 연결 상태를 확인해주세요."); }
    finally { setBusy(false); }
  }
  return <section className="mt-5 space-y-3 border-t pt-4">
    <h3 className="font-bold">{materialId ? "익명 댓글" : "댓글 관리"}</h3>
    {materialId && <form className="space-y-2" onSubmit={e=>{e.preventDefault(); void change();}}>
      <textarea aria-label="익명 댓글" placeholder="댓글을 남겨주세요 (최대 500자)" className="w-full rounded border p-2" maxLength={500} value={draft} onChange={e=>setDraft(e.target.value)} />
      <button disabled={busy || !draft.trim()} className="rounded bg-gray-800 px-3 py-2 text-sm text-white disabled:opacity-50">댓글 등록</button>
    </form>}
    {message && <p role="alert">{message}</p>}
    {loading ? <p>댓글을 불러오는 중입니다.</p> : !message && !rows.length && <p>등록된 댓글이 없습니다.</p>}
    {rows.slice(0,limit).map(r=><article key={r.id} className="border-t py-2">
      {materialId ? <strong>익명</strong> : (
        <a href={`/?ppt=${encodeURIComponent(r.material_id)}`} target="_blank" rel="noopener noreferrer"
          className="font-bold underline decoration-gray-300 underline-offset-4 hover:decoration-current focus-visible:outline focus-visible:outline-2"
          title="PPT 미리보기 (새 탭)">
          {materials?.find(m => m.id === r.material_id)?.title ?? "PPT 자료"}
          <span className="ml-2 text-xs font-normal">새 탭에서 보기</span>
        </a>
      )}
      <small className="ml-2">{new Date(r.created_at).toLocaleDateString("ko-KR")}</small>
      <p className="whitespace-pre-wrap break-all">{r.body}</p>
      {r.admin_reply && <div className="ml-4 mt-3 border-l-2 border-gray-200 pl-3">
        <strong className="text-sm">관리자</strong>
        <p className="whitespace-pre-wrap break-all">{r.admin_reply}</p>
      </div>}
      {!materialId && (editingReply === r.id ? (
        <form className="mt-3 space-y-2" onSubmit={e => { e.preventDefault(); void saveReply(r.id); }}>
          <textarea aria-label="관리자 답글" placeholder="답글을 입력해주세요 (최대 1,000자)" maxLength={1000} value={replyDraft} onChange={e => setReplyDraft(e.target.value)} className="w-full rounded border p-2" disabled={busy} />
          <div className="flex gap-3">
            <button disabled={busy || !replyDraft.trim()} className="rounded bg-gray-800 px-3 py-2 text-sm text-white disabled:opacity-50">답글 저장</button>
            <button type="button" disabled={busy} onClick={() => setEditingReply(null)} className="text-sm">취소</button>
          </div>
        </form>
      ) : <div className="mt-2 flex gap-3">
        <button disabled={busy} onClick={() => { setEditingReply(r.id); setReplyDraft(r.admin_reply ?? ""); }} className="text-sm font-semibold">{r.admin_reply ? "답글 수정" : "답글 작성"}</button>
        {r.admin_reply && <button disabled={busy} onClick={() => void saveReply(r.id, true)} className="text-sm text-red-700">답글 삭제</button>}
      </div>)}
      {!materialId && <button disabled={busy} className="text-sm text-red-700" onClick={()=>void change(r.id)}>삭제</button>}
    </article>)}
    {rows.length>limit && <button onClick={()=>setLimit(n=>n+20)}>댓글 더보기</button>}
  </section>;
}
