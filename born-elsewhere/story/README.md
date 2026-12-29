# 台本の書き方

1行が1命令。上から順に進む。

- 地の文はそのまま書く。`{me}` は一人称、`{n}` は主人公の名前
- せりふ: `n.smile せりふ`。人物は n凪 l ルアナ s朔 tトキ m由紀 jジョルジ、`i` は主人公、`x.名前` は立ち絵のない人。表情を省いて `n. せりふ` とすると立ち絵を出さない
- 表情: normal smile laugh grin sad angry surprise shy cry think
- 選択: `? 問い` のあとに `* [条件] 選択文|効果`、続く行がその先の展開、`;` で終わり。効果は `n+2`（好感度）やフラグ名
- 分かれ道: `@if 条件` `@else` `@end`。条件は `フラグ` `!フラグ` `n>=5`
- 目印と移動: `:名前` と `@go 名前`
- 画面: `@bg 場所 時刻`（場所が変わると人物は退場）`@cg 名前` `@cg off` `@age kid|kid2|teen|adult` `@clear` `@hide n l` `@title 章|題`
- 音: `@mus day|warm|sad|sea|fest|none` `@amb sea|cicada|crowd|water|none` `@sfx bell|chime|phone|knock|boom`
- 手帖: `@tip キー`（`routes.js` の TIPS） / 結末: `@ending キー`（ENDS）
