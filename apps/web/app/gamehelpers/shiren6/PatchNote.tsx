export const PatchNote = () => {
  return (
    <details style={{ fontSize: 16 }}>
      <summary>更新履歴</summary>
      <p>
        2024/3/8
        一部の呪われアイテムで価格が正しいものより1多くなっていた
        バグを修正しました。
        正しくは、呪われの価格は元の価格を0.87倍して切り捨てです。
      </p>
      <p>2024/3/4 正式リリースしました。</p>
    </details>
  );
};
