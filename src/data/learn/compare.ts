import { comparison } from './build';

export const COMPARISONS = [
  comparison({ id: 'label-vs-retlabel', title: '秘密度ラベルと保持ラベル', terms: 'label retlabel', cols: ['秘密度ラベル', '保持ラベル'], rows: [
    { label: '目的', cells: ['見られては困る情報を守る', 'なくなっては困る情報を残し、不要なら消す'] }, { label: '主な役割', cells: ['分類の印、暗号化、透かし', '残す期間、消す時期、レコードの宣言'] }, { label: '働く相手', cells: ['文書・メール・会議・チームやサイト', '文書・メールなど'] }, { label: '社外に出た後', cells: ['暗号化などの保護が残る', 'テナントの外では働かない'] }, { label: '項目に付く数', cells: ['1つ', '1つ'] } ],
    when: [ { scene: '社外の人が開けないようにしたい', pick: '秘密度ラベル', why: '暗号化で、開ける人を決められます。' }, { scene: '契約書を10年間消えないようにしたい', pick: '保持ラベル', why: '文書ごとに残す期間を決められます。' }, { scene: '極秘の契約書を10年残したい', pick: '両方', why: '目的が違うため、同時に付けられます。' } ],
    note: '「秘密度=守り方」「保持=残し方」と覚えます。名前が似ているだけで、置き換えはできません。', refs: 'labels retention' }),
  comparison({ id: 'dlp-vs-label', title: 'DLPと秘密度ラベル', terms: 'dlp label', cols: ['DLP', '秘密度ラベル'], rows: [
    { label: '目的', cells: ['不適切な共有を、その場で防ぐ', '情報を分類し、保護を持ち運ぶ'] }, { label: 'たとえ', cells: ['出口に立つ門番', '文書に付いた印と鍵'] }, { label: '働くとき', cells: ['共有・送信・コピーなどの操作の瞬間', '付いている間ずっと'] }, { label: '社外に出た後', cells: ['出た後の文書は制御できない', '暗号化が残る'] }, { label: 'ユーザーから見た動き', cells: ['注意の表示やブロック', 'ラベルの表示や、操作の制限'] } ],
    when: [ { scene: 'カード番号の誤送信を止めたい', pick: 'DLP', why: '送る瞬間に中身を調べて止められます。' }, { scene: '転送された文書を、他の人が開けないようにしたい', pick: '秘密度ラベル(暗号化)', why: '保護が文書に付いて行きます。' }, { scene: '「極秘」の文書は社外に送らせない', pick: '両方', why: 'ラベルをDLPの条件に使います。' } ],
    note: 'どちらか一方を選ぶものではなく、ラベルを付けてDLPの条件にするのが、よくある組み合わせです。', refs: 'dlp labels dlpRef' }),
  comparison({ id: 'retpolicy-vs-retlabel', title: '保持ポリシーと保持ラベル', terms: 'retpolicy retlabel', cols: ['保持ポリシー', '保持ラベル'], rows: [
    { label: '目的', cells: ['場所全体の基準を決める', '文書ごとの例外を決める'] }, { label: '付く単位', cells: ['メールボックス、サイト、チームなど', '1つの文書やメール'] }, { label: 'ユーザーの操作', cells: ['不要', '手で付ける。自動の適用もできる'] }, { label: '対象の場所の外へ動かしたとき', cells: ['設定は付いて行かない', 'テナントの中なら付いて行く'] }, { label: '処分レビュー・レコード', cells: ['できない', 'できる'] }, { label: 'Teamsのメッセージ', cells: ['対応する', '対応しない'] } ],
    when: [ { scene: '全社員のメールを3年残す', pick: '保持ポリシー', why: '場所をまとめて指定できます。' }, { scene: '同じサイトで契約書だけ10年残す', pick: '保持ラベル', why: '文書ごとに期間を変えられます。' }, { scene: '消す前に担当者の承認が必要', pick: '保持ラベル', why: '処分レビューはラベルの機能です。' } ],
    note: '基準をポリシーで、例外をラベルで決めると、整理しやすくなります。', refs: 'retention' }),
  comparison({ id: 'irm-vs-commcomp', title: 'インサイダーリスク管理とコミュニケーションコンプライアンス', terms: 'irm commcomp', cols: ['インサイダーリスク管理', 'コミュニケーションコンプライアンス'], rows: [
    { label: '目的', cells: ['データの持ち出しなど、危険な行動に気づく', '不適切なメッセージや、規則違反に気づく'] }, { label: '見るもの', cells: ['行動の流れ(ダウンロード、コピー、共有など)', 'メッセージの内容(言葉、画像、機密情報)'] }, { label: '主な情報源', cells: ['監査ログ、端末、人事データなど', 'Teams、Exchange、Viva Engage、Copilotなど'] }, { label: '結果の扱い', cells: ['アラート → ケース → 調査', '一致したメッセージを審査担当者が確認'] }, { label: '共通点', cells: ['ユーザーは既定で仮名', 'ユーザーは既定で仮名'] } ],
    when: [ { scene: '退職予定者の資料の持ち出しに気づきたい', pick: 'インサイダーリスク管理', why: '人事データと行動を組み合わせて評価します。' }, { scene: 'チャットでの嫌がらせに対応したい', pick: 'コミュニケーションコンプライアンス', why: 'メッセージの言葉を検出し、審査できます。' }, { scene: '金融の規制で、社員の連絡を確認する義務がある', pick: 'コミュニケーションコンプライアンス', why: '規制への準拠を目的とした確認に使えます。' } ],
    note: '「行動」か「言葉」かで見分けます。', refs: 'irm comms' }),
  comparison({ id: 'dlp-vs-irm', title: 'DLPとインサイダーリスク管理', terms: 'dlp irm', cols: ['DLP', 'インサイダーリスク管理'], rows: [
    { label: '目的', cells: ['決まりに反する共有を止める', '危険な兆候に気づいて調べる'] }, { label: '見る単位', cells: ['1回の操作', '一定期間の行動の流れ'] }, { label: '主な結果', cells: ['注意、ブロック、アラート', '点数、アラート、ケース'] }, { label: '向いている場面', cells: ['「してはいけないこと」がはっきりしている', '1回ずつでは判断できない'] } ],
    when: [ { scene: 'マイナンバーのメール送信を禁止する', pick: 'DLP', why: '条件がはっきりしていて、その場で止められます。' }, { scene: '少しずつ続く持ち出しに気づきたい', pick: 'インサイダーリスク管理', why: '期間の合計や、流れで判断します。' }, { scene: '危険度の高い人だけ厳しく止めたい', pick: '両方(アダプティブ保護)', why: '危険度をDLPの条件に使います。' } ],
    note: 'アダプティブ保護が、2つの機能をつなぎます。', refs: 'dlp irm adaptive' }),
  comparison({ id: 'audit-vs-edisc', title: '監査とeDiscovery', terms: 'audit ediscovery', cols: ['監査', 'eDiscovery'], rows: [
    { label: '答える問い', cells: ['誰が、いつ、何をしたか', '何が書かれているか'] }, { label: '対象', cells: ['操作の記録', 'メール、文書、メッセージの内容'] }, { label: '内容の保全', cells: ['しない', 'ホールドでできる'] }, { label: '残る期間', cells: ['Standardは180日が既定', '元のデータが残っている間(ホールド中は残る)'] } ],
    when: [ { scene: 'ファイルを消した人を知りたい', pick: '監査', why: '操作とユーザーが記録されています。' }, { scene: '特定の取引先とのやり取りを集めたい', pick: 'eDiscovery', why: '内容で検索して書き出せます。' } ],
    note: '調査では、監査で「誰が」を絞り、eDiscoveryで「内容」を確かめる使い方があります。', refs: 'audit edisc' }),
  comparison({ id: 'hold-vs-retention', title: 'ホールドと保持ポリシー', terms: 'hold retpolicy', cols: ['eDiscoveryのホールド', '保持ポリシー'], rows: [
    { label: '目的', cells: ['特定の調査の証拠を守る', '普段からの保存ルールを守る'] }, { label: '対象', cells: ['関係者のメールやサイト', '全社や部署などの場所'] }, { label: '期間', cells: ['解除するまで', '決めた年数など'] }, { label: '自動で消す機能', cells: ['ない', 'ある'] } ],
    when: [ { scene: '訴訟が終わるまで5人のメールを守る', pick: 'ホールド', why: 'ケースに結び付き、終われば解除できます。' }, { scene: '会計書類を7年残して消す', pick: '保持ポリシーなど', why: '期間と削除を自動で管理できます。' } ],
    note: 'ホールドがあると、保持期間が過ぎても、完全には消えません。', refs: 'ediscHold retention' }),
  comparison({ id: 'sit-vs-edm-vs-classifier', title: 'SIT・EDM・フィンガープリント・分類子', terms: 'sit edm fingerprint classifier', cols: ['SIT', 'EDM', 'フィンガープリント', '分類子'], rows: [
    { label: '見分け方', cells: ['書式と近くの言葉', '実在する値との一致', 'ひな形との似かた', '例から学んだ特徴'] }, { label: '向いている情報', cells: ['カード番号、社員番号', '顧客名簿、患者台帳', '申請書、届出書', '契約書、履歴書'] }, { label: '必要な準備', cells: ['書式の定義', '名簿の登録と更新', 'ひな形の登録', '多数の例(自作の場合)'] }, { label: '注意点', cells: ['似た番号に反応することがある', '名簿の更新が必要', '型が変わると見つけにくい', '結果の確認が必要'] } ],
    when: [ { scene: '社員番号の書式が決まっている', pick: 'SIT', why: '書式を定義するだけで使えます。' }, { scene: '実在する顧客だけを対象にしたい', pick: 'EDM', why: '名簿にない番号には反応しません。' }, { scene: '決まった様式の申請書を見つけたい', pick: 'フィンガープリント', why: '記入内容が違っても、型で見つけます。' }, { scene: '書き方がばらばらの契約書', pick: '分類子', why: '文書の種類の特徴で見分けます。' } ],
    note: '「書式・値・型・種類」の4つの言葉で区別します。', refs: 'sit edm fingerprint classifier' }),
  comparison({ id: 'autolabel-client-vs-service', title: '自動ラベル付け:クライアント側とサービス側', terms: 'autolabel label', cols: ['クライアント側', 'サービス側'], rows: [
    { label: '働くとき', cells: ['Officeで作成・編集中', '保存済み、またはメールの送信中'] }, { label: '設定する場所', cells: ['秘密度ラベルの中', '自動ラベル付けポリシー'] }, { label: 'ユーザーの関わり', cells: ['すすめる表示を出せる。断ることもできる', '関わらない'] }, { label: '対象', cells: ['Officeの文書とメール', 'SharePoint、OneDrive、Exchange'] }, { label: 'シミュレーション', cells: ['ない', '有効にする前に必要'] } ],
    when: [ { scene: '作成者に判断してもらいたい', pick: 'クライアント側(推奨)', why: '提案を表示し、選んでもらえます。' }, { scene: '保存済みの数万件に付けたい', pick: 'サービス側', why: 'ファイルを開かずに付けられます。' } ],
    note: '新しい文書はクライアント側、既存の文書はサービス側と、役割を分けて両方使えます。', refs: 'autoLabel autoSim' }),
  comparison({ id: 'encryptonly-vs-dnf', title: 'Encrypt-OnlyとDo Not Forward', terms: 'ome dnf', cols: ['Encrypt-Only', 'Do Not Forward'], rows: [
    { label: '内容の暗号化', cells: ['する', 'する'] }, { label: '転送', cells: ['制限しない', 'できない'] }, { label: '印刷・コピー', cells: ['制限しない', 'できない'] }, { label: '返信', cells: ['できる', 'できる'] } ],
    when: [ { scene: '安全に届けば、相手の扱いは自由', pick: 'Encrypt-Only', why: '相手の仕事を妨げません。' }, { scene: '本人以外に広げてほしくない', pick: 'Do Not Forward', why: '転送や印刷を制限できます。' } ],
    note: '画面を写真に撮ることまでは防げません。技術の限界も理解しておきましょう。', refs: 'encrypt ome' }),
  comparison({ id: 'record-types', title: '保持ラベル・レコード・規制レコード', terms: 'retlabel record', cols: ['保持ラベル', 'レコード', '規制レコード'], rows: [
    { label: '目的', cells: ['決めた期間残す', '確定した記録を守る', '最も厳しい規制に対応する'] }, { label: '内容の編集', cells: ['できる', 'ロック中はできない', 'できない'] }, { label: '管理者がラベルを外す', cells: ['できる', 'できる', 'できない'] }, { label: '選択肢の表示', cells: ['最初から', '最初から', 'PowerShellで有効にした後'] } ],
    when: [ { scene: '普通の業務文書を残す', pick: '保持ラベル', why: '編集を続けながら残せます。' }, { scene: '確定した契約書を変更させたくない', pick: 'レコード', why: '編集や削除を制限できます。' }, { scene: '規制で、管理者にも変更を認められない', pick: '規制レコード', why: '元に戻せないため、必要な場合だけ使います。' } ],
    note: '下に行くほど、後戻りが難しくなります。', refs: 'records' }),
  comparison({ id: 'rcd-vs-rac', title: 'RCDとRAC', terms: 'rcd rac', cols: ['制限付きコンテンツ検出(RCD)', '制限付きアクセス制御(RAC)'], rows: [
    { label: '目的', cells: ['AIや検索で見つかりにくくする', '入れる人を、決めたグループに絞る'] }, { label: '今の権限', cells: ['変わらない', 'グループ外の人は、権限があっても入れない'] }, { label: 'リンクで直接開く', cells: ['権限があれば開ける', 'グループ外の人は開けない'] }, { label: '位置付け', cells: ['一時的な対策', 'サイトを守る継続的な制御としても使える'] } ],
    when: [ { scene: '権限を整理する間、Copilotに出したくない', pick: 'RCD', why: '普段の利用を変えずに、発見だけを抑えます。' }, { scene: '役員だけが開けるようにしたい', pick: 'RAC', why: 'グループ以外の人を止められます。' } ],
    note: '「地図から消す」のがRCD、「入口に門番を置く」のがRACです。', refs: 'rcd rac' }),
];
