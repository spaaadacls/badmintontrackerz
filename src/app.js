import catalog from './data/catalog.json';
import {
  assertAllowedGoogleAccount,
  observeAuth,
  prepareAuth,
  signInWithGoogle,
  signOutCurrentUser
} from './firebase.js';
import {
  clearRepositoryUser,
  repositoryAction,
  setRepositoryUser
} from './repository.js';

'use strict';

    const I18N = {
      en: {
        appTitle: 'Badminton Progress Tracker', navDashboard: 'Overview', navSkills: 'Skills', navScore: 'Score', navTactics: 'Tactics', navProfiles: 'Profiles',
        googleAccount: 'Google account', synced: 'Saved', saving: 'Saving…', unsaved: 'Unsaved', saveFailed: 'Save failed',
        noProfile: 'No profile', createFirst: 'Create your first player profile to begin.', createProfile: 'Create profile', editProfile: 'Edit profile', newProfile: 'New profile',
        overview: 'Progress overview', overviewSub: 'Ratings, targets and the largest development gaps.', playerAverage: 'Player average', coachAverage: 'Coach average', targetAverage: 'Target average', targetsReached: 'Targets reached',
        categoryProgress: 'Progress by category', developmentPriorities: 'Development priorities', noTargets: 'Set target ratings to generate development priorities.',
        primary: 'Primary rating', gap: 'gap', of: 'of', techniques: 'techniques',
        skillsTitle: 'Skill and technique ratings', skillsSub: 'Rate from 0—not learned—to 10—mastery. Changes save automatically.', searchSkills: 'Search techniques', allCategories: 'All', tutorial: 'Tutorial',
        playerRating: 'Player rating', coachRating: 'Coach rating', targetRating: 'Target', notes: 'Notes / coaching cues', saveNow: 'Save now', ratingScale: 'How to use the 0–10 scale',
        scoreTitle: 'Match scorekeeper', scoreSub: 'Configure the match format, points, service order and rally pattern.', sideA: 'Side A', sideB: 'Side B', discipline: 'Discipline', serving: 'Serving', rightCourt: 'Right service court', leftCourt: 'Left service court',
        undo: 'Undo', swapDisplay: 'Swap display sides', newMatch: 'New match', saveMatch: 'Save match', matchComplete: 'Match complete', gameScore: 'Games', matchHistory: 'Recent saved matches', noMatches: 'No saved matches yet.',
        tacticsTitle: 'Interactive tactics board', tacticsSub: 'Drag players, add a shuttle, and draw movement or shot lines.', selectMove: 'Select / move', arrow: 'Arrow', line: 'Line', deleteTool: 'Delete', addTeamA: 'Add Team A player', addTeamB: 'Add Team B player', addShuttle: 'Add shuttle',
        clearBoard: 'Clear board', tacticTitle: 'Diagram title', saveDiagram: 'Save diagram', savedDiagrams: 'Saved diagrams', noDiagrams: 'No saved diagrams yet.', load: 'Load', remove: 'Delete',
        profilesTitle: 'Player profiles', profilesSub: 'Create your own profile or maintain student profiles as a coach.', selfProfile: 'Myself', studentProfile: 'Student / other player', profileType: 'Profile type', name: 'Name', emailOptional: 'Email (optional)', preferredLanguage: 'Preferred language', profileNotes: 'Profile notes', saveProfile: 'Save profile', deleteProfile: 'Delete profile', selectProfile: 'Use profile', privateStorage: 'Private Firebase cloud storage', openDataSheet: 'Cloud data is protected by your Google sign-in',
        confirmDeleteProfile: 'Delete this profile and all of its ratings, matches and tactics?', confirmDeleteDiagram: 'Delete this saved diagram?', requiredName: 'Please enter a name.', savedOk: 'Saved successfully.', deletedOk: 'Deleted.',
        foundations: 'Foundations', footwork: 'Footwork', serveReturn: 'Serve & return', overhead: 'Overhead forehand', backhandRear: 'Rear-court backhand', midcourt: 'Midcourt', net: 'Net & forecourt', defence: 'Defence', tactical: 'Tactical / performance',
        MS: "Men's singles", WS: "Women's singles", MD: "Men's doubles", WD: "Women's doubles", XD_M: 'Mixed doubles — male role', XD_W: 'Mixed doubles — female role',
        self: 'Self', student: 'Student', relevantCount: 'Relevant techniques', profileDiscipline: 'Playing discipline', profileLanguage: 'Display language', scoreSaved: 'Match saved.', diagramSaved: 'Diagram saved.',
        scale0: '0 — Not learned', scale1: '1 — Recognises the technique', scale2: '2 — Can imitate the basic action', scale3: '3 — Sometimes succeeds in a simple feed', scale4: '4 — Repeatable in a controlled drill', scale5: '5 — Usable in a low-pressure game', scale6: '6 — Consistent at club level', scale7: '7 — Effective under pressure', scale8: '8 — Adaptable, accurate and deceptive', scale9: '9 — Competition-grade consistency', scale10: '10 — Mastery; teaches and adapts it reliably',
        noSkills: 'No techniques match the current filter.', gameWinner: 'Game winner', matchWinner: 'Match winner', startNewConfirm: 'Start a new match and clear the current score?', courtHelp: 'Tap a side to change the server. Service court is based on the serving side’s score.',
        loadingError: 'The tracker could not load your Firebase data. Check the connection, Firebase configuration and Firestore rules, then retry.', retry: 'Retry', unsavedBeforeSwitch: 'Saving ratings before switching profile…'
      },
      yue: {
        appTitle: '羽毛球技術進度追蹤器', navDashboard: '總覽', navSkills: '技術', navScore: '計分', navTactics: '戰術板', navProfiles: '檔案',
        googleAccount: 'Google 帳戶', synced: '已儲存', saving: '儲存中…', unsaved: '未儲存', saveFailed: '儲存失敗',
        noProfile: '未有球員檔案', createFirst: '先建立第一個球員檔案就可以開始。', createProfile: '建立檔案', editProfile: '編輯檔案', newProfile: '新增檔案',
        overview: '進度總覽', overviewSub: '查看評分、目標及最大進步空間。', playerAverage: '球員平均', coachAverage: '教練平均', targetAverage: '目標平均', targetsReached: '已達目標',
        categoryProgress: '各類技術進度', developmentPriorities: '優先改善項目', noTargets: '設定目標評分後，系統會列出優先改善項目。',
        primary: '主要評分', gap: '差距', of: '/', techniques: '項技術',
        skillsTitle: '技術及動作評分', skillsSub: '由 0（未學）至 10（掌握）評分；修改會自動儲存。', searchSkills: '搜尋技術', allCategories: '全部', tutorial: '教學片',
        playerRating: '球員評分', coachRating: '教練評分', targetRating: '目標', notes: '備註／教練提示', saveNow: '立即儲存', ratingScale: '0–10 評分準則',
        scoreTitle: '比賽計分器', scoreSub: '可設定局制、每局分數、發接發次序及全場得分走勢。', sideA: 'A 方', sideB: 'B 方', discipline: '比賽項目', serving: '發球', rightCourt: '右發球區', leftCourt: '左發球區',
        undo: '復原', swapDisplay: '左右對調顯示', newMatch: '新比賽', saveMatch: '儲存比賽', matchComplete: '比賽完成', gameScore: '局數', matchHistory: '最近比賽紀錄', noMatches: '暫時未有已儲存比賽。',
        tacticsTitle: '互動羽毛球戰術板', tacticsSub: '拖曳球員、加入羽毛球，並畫出走位或球路。', selectMove: '選取／移動', arrow: '箭嘴', line: '直線', deleteTool: '刪除工具', addTeamA: '加入 A 隊球員', addTeamB: '加入 B 隊球員', addShuttle: '加入羽毛球',
        clearBoard: '清除戰術板', tacticTitle: '戰術圖名稱', saveDiagram: '儲存戰術圖', savedDiagrams: '已儲存戰術圖', noDiagrams: '暫時未有已儲存戰術圖。', load: '載入', remove: '刪除',
        profilesTitle: '球員檔案', profilesSub: '可建立自己或由教練管理的學員檔案。', selfProfile: '自己', studentProfile: '學員／其他球員', profileType: '檔案類型', name: '姓名', emailOptional: '電郵（選填）', preferredLanguage: '慣用語言', profileNotes: '檔案備註', saveProfile: '儲存檔案', deleteProfile: '刪除檔案', selectProfile: '使用檔案', privateStorage: '私人 Firebase 雲端儲存', openDataSheet: '雲端資料受 Google 登入身份保護',
        confirmDeleteProfile: '刪除此檔案及所有評分、比賽和戰術圖？', confirmDeleteDiagram: '刪除此戰術圖？', requiredName: '請輸入姓名。', savedOk: '已成功儲存。', deletedOk: '已刪除。',
        foundations: '基本功', footwork: '步法', serveReturn: '發球及接發', overhead: '正手上手球', backhandRear: '後場反手', midcourt: '中場', net: '網前', defence: '防守', tactical: '戰術／實戰能力',
        MS: '男子單打', WS: '女子單打', MD: '男子雙打', WD: '女子雙打', XD_M: '混合雙打－男方角色', XD_W: '混合雙打－女方角色',
        self: '自己', student: '學員', relevantCount: '相關技術', profileDiscipline: '主要項目', profileLanguage: '顯示語言', scoreSaved: '比賽已儲存。', diagramSaved: '戰術圖已儲存。',
        scale0: '0 — 未學過', scale1: '1 — 認得呢項技術', scale2: '2 — 能模仿基本動作', scale3: '3 — 簡單餵球下偶爾成功', scale4: '4 — 受控練習中可重複做到', scale5: '5 — 低壓比賽中用得到', scale6: '6 — 球會水平下穩定', scale7: '7 — 受壓下仍有效', scale8: '8 — 能調節、準確並具隱蔽性', scale9: '9 — 比賽級穩定性', scale10: '10 — 完全掌握，能可靠教授及調整',
        noSkills: '目前篩選下沒有技術。', gameWinner: '本局勝方', matchWinner: '比賽勝方', startNewConfirm: '開始新比賽並清除目前分數？', courtHelp: '點按其中一方可更改發球方；發球區按發球方目前分數判斷。',
        loadingError: '未能載入 Firebase 資料。請檢查網絡、Firebase 設定及 Firestore 規則後重試。', retry: '重試', unsavedBeforeSwitch: '轉換檔案前正在儲存評分…'
      },
      zh: {
        appTitle: '羽毛球技术进度追踪器', navDashboard: '总览', navSkills: '技术', navScore: '计分', navTactics: '战术板', navProfiles: '档案',
        googleAccount: 'Google 账号', synced: '已保存', saving: '保存中…', unsaved: '未保存', saveFailed: '保存失败',
        noProfile: '没有球员档案', createFirst: '先创建第一个球员档案即可开始。', createProfile: '创建档案', editProfile: '编辑档案', newProfile: '新增档案',
        overview: '进度总览', overviewSub: '查看评分、目标和最大的提升空间。', playerAverage: '球员平均', coachAverage: '教练平均', targetAverage: '目标平均', targetsReached: '已达目标',
        categoryProgress: '各类技术进度', developmentPriorities: '优先改善项目', noTargets: '设置目标评分后，系统会列出优先改善项目。',
        primary: '主要评分', gap: '差距', of: '/', techniques: '项技术',
        skillsTitle: '技术及动作评分', skillsSub: '由 0（未学）至 10（掌握）评分；修改会自动保存。', searchSkills: '搜索技术', allCategories: '全部', tutorial: '教学视频',
        playerRating: '球员评分', coachRating: '教练评分', targetRating: '目标', notes: '备注／教练提示', saveNow: '立即保存', ratingScale: '0–10 评分标准',
        scoreTitle: '比赛计分器', scoreSub: '可设置局制、每局分数、发接发顺序及全场得分走势。', sideA: 'A 方', sideB: 'B 方', discipline: '比赛项目', serving: '发球', rightCourt: '右发球区', leftCourt: '左发球区',
        undo: '撤销', swapDisplay: '左右对调显示', newMatch: '新比赛', saveMatch: '保存比赛', matchComplete: '比赛完成', gameScore: '局数', matchHistory: '最近比赛记录', noMatches: '暂时没有已保存比赛。',
        tacticsTitle: '互动羽毛球战术板', tacticsSub: '拖动球员、加入羽毛球，并画出走位或球路。', selectMove: '选择／移动', arrow: '箭头', line: '直线', deleteTool: '删除工具', addTeamA: '加入 A 队球员', addTeamB: '加入 B 队球员', addShuttle: '加入羽毛球',
        clearBoard: '清除战术板', tacticTitle: '战术图名称', saveDiagram: '保存战术图', savedDiagrams: '已保存战术图', noDiagrams: '暂时没有已保存战术图。', load: '加载', remove: '删除',
        profilesTitle: '球员档案', profilesSub: '可创建自己或由教练管理的学员档案。', selfProfile: '自己', studentProfile: '学员／其他球员', profileType: '档案类型', name: '姓名', emailOptional: '邮箱（选填）', preferredLanguage: '常用语言', profileNotes: '档案备注', saveProfile: '保存档案', deleteProfile: '删除档案', selectProfile: '使用档案', privateStorage: '私人 Firebase 云端存储', openDataSheet: '云端数据受 Google 登录身份保护',
        confirmDeleteProfile: '删除此档案及所有评分、比赛和战术图？', confirmDeleteDiagram: '删除此战术图？', requiredName: '请输入姓名。', savedOk: '已成功保存。', deletedOk: '已删除。',
        foundations: '基本功', footwork: '步法', serveReturn: '发球及接发', overhead: '正手上手球', backhandRear: '后场反手', midcourt: '中场', net: '网前', defence: '防守', tactical: '战术／实战能力',
        MS: '男子单打', WS: '女子单打', MD: '男子双打', WD: '女子双打', XD_M: '混合双打－男方角色', XD_W: '混合双打－女方角色',
        self: '自己', student: '学员', relevantCount: '相关技术', profileDiscipline: '主要项目', profileLanguage: '显示语言', scoreSaved: '比赛已保存。', diagramSaved: '战术图已保存。',
        scale0: '0 — 未学过', scale1: '1 — 认识这项技术', scale2: '2 — 能模仿基本动作', scale3: '3 — 简单喂球下偶尔成功', scale4: '4 — 受控练习中可重复做到', scale5: '5 — 低压比赛中可以使用', scale6: '6 — 俱乐部水平下稳定', scale7: '7 — 压力下仍然有效', scale8: '8 — 能调整、准确并具隐蔽性', scale9: '9 — 比赛级稳定性', scale10: '10 — 完全掌握，能可靠教学及调整',
        noSkills: '当前筛选下没有技术。', gameWinner: '本局胜方', matchWinner: '比赛胜方', startNewConfirm: '开始新比赛并清除当前分数？', courtHelp: '点击其中一方可更改发球方；发球区按发球方当前分数判断。',
        loadingError: '无法加载 Firebase 数据。请检查网络、Firebase 配置和 Firestore 规则后重试。', retry: '重试', unsavedBeforeSwitch: '切换档案前正在保存评分…'
      }
    };


    const EXTRA_I18N = {
      en: {
        offlineMode: 'Offline / cached mode. Changes remain on this device until the connection is restored.', reconnect: 'Reconnect', repairStorage: 'Repair storage', repairConfirm: 'Create a new data Sheet? Only do this if the previous Sheet was deleted or is permanently inaccessible.', storageRepaired: 'A new private data Sheet was created.', unexpectedError: 'An unexpected display error occurred. Your current match and board were kept locally.', reloadSection: 'Reload section',
        matchFormat: 'Match format', bestOf1: 'Best of 1', bestOf3: 'Best of 3', bestOf5: 'Best of 5', pointsPerGame: 'Points per game', winByTwo: 'Win by 2 points', pointCap: 'Maximum score (0 = no cap)', matchType: 'Match type', singlesGame: 'Singles', doublesGame: 'Doubles', playerA1: 'A player 1', playerA2: 'A player 2', playerB1: 'B player 1', playerB2: 'B player 2', initialServerSide: 'First serving side', initialServer: 'First server', initialReceiver: 'First receiver', startMatch: 'Start match', startNextGame: 'Start next game', gameReady: 'Select the server and receiver, then start the game.', setupLocked: 'Match settings lock after the first rally. Start a new match to change them.', gameNumber: 'Game', serverToReceiver: 'serves to', serviceOrder: 'Service order and court positions', rightSide: 'Right court', leftSide: 'Left court', awaitingNextGame: 'Game complete. Confirm the server and receiver for the next game.',
        rallyPattern: 'Score pattern', rallyPatternSub: 'Every rally, running score, scoring runs and service changes.', currentRun: 'Current run', longestRunA: 'Longest A run', longestRunB: 'Longest B run', leadChanges: 'Lead changes', rallyNo: 'Rally', pointWonBy: 'Point won by', scoreAfter: 'Score', serverBefore: 'Server before', receiverBefore: 'Receiver before', serverAfter: 'Next server', receiverAfter: 'Next receiver', serviceChanged: 'Service changed', noRallies: 'No rallies recorded yet.', correctLastPoint: 'Use Undo to correct the most recent rally.', formatLabel: 'Format', savedInProgress: 'In progress',
        tacticExamples: 'Coaching examples', doublesRotations: 'Common doubles rotations', singlesSelections: 'Basic singles shot selection', loadExample: 'Load example', exampleLoaded: 'Example loaded. Drag the players or edit the arrows to explore alternatives.',
        exFrontBack: 'Front–back attacking formation', exFrontBackD: 'Rear player attacks while the front player hunts blocks and net replies. Keep the middle channel covered.', exSideSide: 'Side-by-side defence', exSideSideD: 'Defend one half each, then move forward together when a block or counterattack regains the attack.', exAttackRotate: 'Rear attacker rotates forward', exAttackRotateD: 'After a steep drop or controlled smash, the rear attacker follows forward while the partner rotates behind to cover the lift.', exServeThird: 'Doubles serve and third shot', exServeThirdD: 'Server stays alert at the net; partner covers the rear and midcourt. Push or intercept the return before it rises.',
        exFourCorners: 'Move the opponent through four corners', exFourCornersD: 'Use depth first, then change direction to the open forecourt. Recover toward a base that reflects your shot quality.', exClearDrop: 'Clear–drop variation', exClearDropD: 'Use the same overhead preparation, alternating deep clears and drops to disturb the opponent’s timing.', exSmashNet: 'Straight smash and net follow-up', exSmashNetD: 'Smash straight to reduce the return angle, then move forward for the block while protecting the straight lift.', exNeutralClear: 'Neutralise with a high deep clear', exNeutralClearD: 'When late or off balance, choose height and depth to regain time instead of forcing a low-percentage attack.'
      },
      yue: {
        offlineMode: '現正使用離線／快取模式。連線恢復前，變更會暫存在此裝置。', reconnect: '重新連線', repairStorage: '修復儲存空間', repairConfirm: '要建立新的資料表嗎？只應在舊資料表已刪除或永久無法開啟時使用。', storageRepaired: '已建立新的私人資料表。', unexpectedError: '畫面發生未預期錯誤；目前比賽及戰術板已保留在此裝置。', reloadSection: '重新載入部分',
        matchFormat: '比賽局制', bestOf1: '一局定勝負', bestOf3: '三局兩勝', bestOf5: '五局三勝', pointsPerGame: '每局分數', winByTwo: '需要領先 2 分', pointCap: '最高分（0＝不設上限）', matchType: '比賽類型', singlesGame: '單打', doublesGame: '雙打', playerA1: 'A 方球員 1', playerA2: 'A 方球員 2', playerB1: 'B 方球員 1', playerB2: 'B 方球員 2', initialServerSide: '首先發球一方', initialServer: '首先發球球員', initialReceiver: '首先接發球球員', startMatch: '開始比賽', startNextGame: '開始下一局', gameReady: '選擇發球及接發球球員後開始。', setupLocked: '第一球開始後設定會鎖定；如要更改請開新比賽。', gameNumber: '第', serverToReceiver: '發球予', serviceOrder: '發球次序及站位', rightSide: '右發球區', leftSide: '左發球區', awaitingNextGame: '本局完成，請確認下一局發球及接發球球員。',
        rallyPattern: '全場得分走勢', rallyPatternSub: '記錄每一球、即時比分、連續得分及發球轉換。', currentRun: '目前連得', longestRunA: 'A 方最長連得', longestRunB: 'B 方最長連得', leadChanges: '領先轉換', rallyNo: '球次', pointWonBy: '得分方', scoreAfter: '比分', serverBefore: '得分前發球', receiverBefore: '得分前接發', serverAfter: '下一球發球', receiverAfter: '下一球接發', serviceChanged: '發球權轉換', noRallies: '暫時未有得分紀錄。', correctLastPoint: '如需更正最近一球，請使用復原。', formatLabel: '賽制', savedInProgress: '進行中',
        tacticExamples: '教學例子', doublesRotations: '常見雙打輪轉', singlesSelections: '單打基本球路選擇', loadExample: '載入例子', exampleLoaded: '例子已載入，可拖曳球員或修改箭嘴探索不同選擇。',
        exFrontBack: '前後進攻站位', exFrontBackD: '後場球員主攻，前場球員封網及搶擋網；同時要照顧中路。', exSideSide: '左右防守站位', exSideSideD: '兩人各守半場，成功擋網或反抽重奪進攻後一同向前轉換。', exAttackRotate: '後場攻手向前輪轉', exAttackRotateD: '後場球員打出較斜的吊球或受控殺球後跟前，拍檔轉到後場補位防挑球。', exServeThird: '雙打發球及第三拍', exServeThirdD: '發球者留意網前，拍檔覆蓋中後場；趁接發球未升高前推壓或攔截。',
        exFourCorners: '四角調動', exFourCornersD: '先打深度，再轉向空出的前場；回位中心應按自己球質調整。', exClearDrop: '高遠與吊球變化', exClearDropD: '保持相同上手準備，在深高遠及吊球之間轉換，打亂對手時間。', exSmashNet: '直線殺球跟網', exSmashNetD: '直線殺球可縮窄回球角度，之後向前跟擋網，同時留意直線挑球。', exNeutralClear: '高深球化解被動', exNeutralClearD: '遲到或失平衡時，以高度及深度爭取回位時間，不要勉強低成功率進攻。'
      },
      zh: {
        offlineMode: '当前使用离线／缓存模式。连接恢复前，变更会暂存在此设备。', reconnect: '重新连接', repairStorage: '修复存储', repairConfirm: '要创建新的数据表吗？仅应在旧数据表已删除或永久无法打开时使用。', storageRepaired: '已创建新的私人数据表。', unexpectedError: '界面发生意外错误；当前比赛和战术板已保存在此设备。', reloadSection: '重新加载部分',
        matchFormat: '比赛局制', bestOf1: '一局定胜负', bestOf3: '三局两胜', bestOf5: '五局三胜', pointsPerGame: '每局分数', winByTwo: '需要领先 2 分', pointCap: '最高分（0＝无上限）', matchType: '比赛类型', singlesGame: '单打', doublesGame: '双打', playerA1: 'A 方球员 1', playerA2: 'A 方球员 2', playerB1: 'B 方球员 1', playerB2: 'B 方球员 2', initialServerSide: '首先发球一方', initialServer: '首先发球球员', initialReceiver: '首先接发球球员', startMatch: '开始比赛', startNextGame: '开始下一局', gameReady: '选择发球和接发球球员后开始。', setupLocked: '第一球开始后设置会锁定；如需更改请开始新比赛。', gameNumber: '第', serverToReceiver: '发球给', serviceOrder: '发球顺序及站位', rightSide: '右发球区', leftSide: '左发球区', awaitingNextGame: '本局完成，请确认下一局发球和接发球球员。',
        rallyPattern: '全场得分走势', rallyPatternSub: '记录每一球、即时比分、连续得分及发球转换。', currentRun: '当前连得', longestRunA: 'A 方最长连得', longestRunB: 'B 方最长连得', leadChanges: '领先转换', rallyNo: '球次', pointWonBy: '得分方', scoreAfter: '比分', serverBefore: '得分前发球', receiverBefore: '得分前接发', serverAfter: '下一球发球', receiverAfter: '下一球接发', serviceChanged: '发球权转换', noRallies: '暂时没有得分记录。', correctLastPoint: '如需更正最近一球，请使用撤销。', formatLabel: '赛制', savedInProgress: '进行中',
        tacticExamples: '教学示例', doublesRotations: '常见双打轮转', singlesSelections: '单打基本球路选择', loadExample: '加载示例', exampleLoaded: '示例已加载，可拖动球员或修改箭头探索不同选择。',
        exFrontBack: '前后进攻站位', exFrontBackD: '后场球员主攻，前场球员封网及抢挡网；同时覆盖中路。', exSideSide: '左右防守站位', exSideSideD: '两人各守半场，成功挡网或反抽夺回进攻后一起向前转换。', exAttackRotate: '后场攻手向前轮转', exAttackRotateD: '后场球员打出较陡吊球或受控杀球后跟进，搭档转到后场补位防挑球。', exServeThird: '双打发球及第三拍', exServeThirdD: '发球者留意网前，搭档覆盖中后场；趁接发球未升高前推压或拦截。',
        exFourCorners: '四角调动', exFourCornersD: '先打深度，再转向空出的前场；回位中心应按自己的球质调整。', exClearDrop: '高远与吊球变化', exClearDropD: '保持相同上手准备，在深高远和吊球之间转换，打乱对手节奏。', exSmashNet: '直线杀球跟网', exSmashNetD: '直线杀球可缩小回球角度，随后向前跟挡网，同时留意直线挑球。', exNeutralClear: '高深球化解被动', exNeutralClearD: '来球较迟或失去平衡时，以高度和深度争取回位时间，不要勉强低成功率进攻。'
      }
    };
    Object.keys(EXTRA_I18N).forEach(language => Object.assign(I18N[language], EXTRA_I18N[language]));

    const CLOUD_I18N = {
      en: {
        googleAccount: 'Google account', synced: 'Synced', saving: 'Syncing…', unsaved: 'Waiting to sync', saveFailed: 'Sync failed',
        skillsSub: 'Rate from 0—not learned—to 10—mastery. Changes sync automatically to your account.',
        privateStorage: 'Private Firebase cloud storage', openDataSheet: 'Cloud data is protected by your Google sign-in',
        localStorageNote: 'Profiles, ratings, saved matches and tactics are stored in Cloud Firestore under your Firebase user ID. A local offline cache helps the app continue during short network interruptions.',
        exportBackup: 'Export backup', importBackup: 'Import backup', resetLocalData: 'Delete cloud data', storageUsage: 'Approximate backup size',
        exportReady: 'Backup downloaded.', importConfirm: 'Replace the data currently stored in this Google account with this backup?', importComplete: 'Backup imported and synced.', importInvalid: 'This is not a valid Badminton Progress Tracker backup.',
        resetLocalConfirm: 'Delete all profiles, ratings, saved matches and saved tactics from this Google account? Export a backup first if needed.', resetComplete: 'Cloud data has been deleted.',
        storageUnavailable: 'Cloud sync is temporarily unavailable. Unsaved work remains in this browser and will be retried.', retryStorage: 'Retry cloud connection', storageRestored: 'Cloud connection restored.',
        loadingError: 'The tracker could not load your Firebase data. Check the connection, Firebase configuration and Firestore rules, then retry.',
        localModeStatus: 'Google authenticated · Firestore cloud sync', backupIncludesSession: 'The backup also includes the current in-progress match and tactics board.', chooseBackupFile: 'Choose backup file',
        signInTitle: 'Sign in to your tracker', signInText: 'Use Google Sign-In to securely retrieve your profiles, ratings, matches and tactics from Firebase.', signInGoogle: 'Continue with Google', signOut: 'Sign out',
        authCancelled: 'Google sign-in was cancelled.', wrongDomain: 'This Google account is not permitted for this app.', cloudMigrationPrompt: 'Existing tracker data was found in this browser. Upload it to this Google account?', migrationComplete: 'Existing browser data was uploaded to Firebase.', cloudStatus: 'Cloud synced', accountDeleteHelp: 'This removes tracker data from the signed-in account; it does not delete the Google account.'
      },
      yue: {
        googleAccount: 'Google 帳戶', synced: '已同步', saving: '同步中…', unsaved: '等候同步', saveFailed: '同步失敗',
        skillsSub: '由 0（未學）至 10（掌握）評分；變更會自動同步到你的帳戶。',
        privateStorage: '私人 Firebase 雲端儲存', openDataSheet: '雲端資料受 Google 登入身份保護',
        localStorageNote: '球員檔案、評分、比賽及戰術圖會按你的 Firebase 使用者 ID 儲存在 Cloud Firestore。本機離線快取可在短暫斷線時維持運作。',
        exportBackup: '匯出備份', importBackup: '匯入備份', resetLocalData: '刪除雲端資料', storageUsage: '備份約佔空間',
        exportReady: '備份已下載。', importConfirm: '以此備份取代目前儲存在這個 Google 帳戶的資料？', importComplete: '備份已匯入並同步。', importInvalid: '這不是有效的羽毛球進度追蹤器備份。',
        resetLocalConfirm: '刪除這個 Google 帳戶內所有球員檔案、評分、已儲存比賽及戰術圖？如有需要，請先匯出備份。', resetComplete: '雲端資料已刪除。',
        storageUnavailable: '雲端同步暫時無法使用。未同步內容仍保留在此瀏覽器，系統會重試。', retryStorage: '重試雲端連線', storageRestored: '雲端連線已恢復。',
        loadingError: '未能載入 Firebase 資料。請檢查網絡、Firebase 設定及 Firestore 規則後重試。',
        localModeStatus: 'Google 已驗證 · Firestore 雲端同步', backupIncludesSession: '備份亦包括目前進行中的比賽及戰術板。', chooseBackupFile: '選擇備份檔案',
        signInTitle: '登入你的追蹤器', signInText: '使用 Google 登入，安全地從 Firebase 讀取球員檔案、評分、比賽及戰術圖。', signInGoogle: '使用 Google 繼續', signOut: '登出',
        authCancelled: 'Google 登入已取消。', wrongDomain: '這個 Google 帳戶未獲准使用此程式。', cloudMigrationPrompt: '此瀏覽器找到現有追蹤器資料，是否上載到這個 Google 帳戶？', migrationComplete: '現有瀏覽器資料已上載到 Firebase。', cloudStatus: '雲端已同步', accountDeleteHelp: '此操作只會移除追蹤器資料，不會刪除 Google 帳戶。'
      },
      zh: {
        googleAccount: 'Google 账号', synced: '已同步', saving: '同步中…', unsaved: '等待同步', saveFailed: '同步失败',
        skillsSub: '从 0（未学）至 10（掌握）评分；更改会自动同步到你的账号。',
        privateStorage: '私人 Firebase 云端存储', openDataSheet: '云端数据受 Google 登录身份保护',
        localStorageNote: '球员档案、评分、比赛及战术图会按你的 Firebase 用户 ID 保存在 Cloud Firestore。本地离线缓存可在短暂断线时继续使用。',
        exportBackup: '导出备份', importBackup: '导入备份', resetLocalData: '删除云端数据', storageUsage: '备份大约占用',
        exportReady: '备份已下载。', importConfirm: '使用此备份替换当前保存在这个 Google 账号的数据？', importComplete: '备份已导入并同步。', importInvalid: '这不是有效的羽毛球进度追踪器备份。',
        resetLocalConfirm: '删除这个 Google 账号内所有球员档案、评分、已保存比赛及战术图？如有需要，请先导出备份。', resetComplete: '云端数据已删除。',
        storageUnavailable: '云端同步暂时不可用。未同步内容仍保留在此浏览器，系统会重试。', retryStorage: '重试云端连接', storageRestored: '云端连接已恢复。',
        loadingError: '无法加载 Firebase 数据。请检查网络、Firebase 配置和 Firestore 规则后重试。',
        localModeStatus: 'Google 已验证 · Firestore 云端同步', backupIncludesSession: '备份也包括当前进行中的比赛和战术板。', chooseBackupFile: '选择备份文件',
        signInTitle: '登录你的追踪器', signInText: '使用 Google 登录，安全地从 Firebase 读取球员档案、评分、比赛及战术图。', signInGoogle: '使用 Google 继续', signOut: '退出',
        authCancelled: 'Google 登录已取消。', wrongDomain: '这个 Google 账号未获准使用此应用。', cloudMigrationPrompt: '此浏览器找到现有追踪器数据，是否上传到这个 Google 账号？', migrationComplete: '现有浏览器数据已上传到 Firebase。', cloudStatus: '云端已同步', accountDeleteHelp: '此操作只会移除追踪器数据，不会删除 Google 账号。'
      }
    };
    Object.keys(CLOUD_I18N).forEach(language => Object.assign(I18N[language], CLOUD_I18N[language]));

    const CATEGORY_KEYS = ['foundations', 'footwork', 'serveReturn', 'overhead', 'backhandRear', 'midcourt', 'net', 'defence', 'tactical'];
    const DISCIPLINES = ['MS', 'WS', 'MD', 'WD', 'XD_M', 'XD_W'];
    const LOCAL_KEYS = Object.freeze({
      database: 'badmintonTrackerLocalDatabaseV3',
      staging: 'badmintonTrackerLocalDatabaseV3Staging',
      backup: 'badmintonTrackerLocalDatabaseV3Backup',
      legacyBootstrap: 'badmintonTrackerBootstrapV2',
      session: 'badmintonTrackerSessionV3',
      legacySession: 'badmintonTrackerSessionV2',
      language: 'badmintonTrackerLanguage',
      activeProfile: 'badmintonTrackerProfile'
    });
    function safeStorageGet(key, fallback = null) {
      try { const value = window.localStorage.getItem(key); return value == null ? fallback : value; } catch (_) { return fallback; }
    }
    function safeStorageSet(key, value) {
      try { window.localStorage.setItem(key, value); return true; } catch (error) { if (typeof state !== 'undefined') { state.storageAvailable = false; state.lastStorageError = error.message || String(error); } return false; }
    }
    function safeStorageRemove(key) {
      try { window.localStorage.removeItem(key); return true; } catch (_) { return false; }
    }
    const STATIC_BOOTSTRAP = (() => {
      const parsed = catalog && typeof catalog === 'object' ? catalog : {};
      if (!Array.isArray(parsed.skills) || !parsed.skills.length) {
        return { app: { name: 'Badminton Progress Tracker', version: '4.1.0' }, skills: [], catalogueError: 'Skill catalogue is empty.' };
      }
      return parsed;
    })();
    const state = {
      data: null,
      user: null,
      authReady: false,
      sessionSyncTimer: null,
      lang: safeStorageGet(LOCAL_KEYS.language, 'en'),
      activeProfileId: safeStorageGet(LOCAL_KEYS.activeProfile, ''),
      activeView: 'dashboard',
      category: 'all',
      skillSearch: '',
      currentRatings: {},
      ratingsDirty: false,
      saveTimer: null,
      profileEditingId: '',
      score: null,
      tactic: null,
      tacticTool: 'select',
      tacticUndo: [],
      pointerAction: null,
      offline: false,
      lastServerError: '',
      repairAvailable: false,
      renderingError: false,
      storageAvailable: true,
      lastStorageError: ''
    };

    const el = (id) => document.getElementById(id);
    const esc = (value) => String(value == null ? '' : value).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
    const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
    const locale = () => state.lang === 'en' ? 'en-GB' : state.lang === 'yue' ? 'zh-HK' : 'zh-CN';

    document.addEventListener('DOMContentLoaded', init);
    window.addEventListener('error', event => handleGlobalError(event.error || new Error(event.message || 'Unknown browser error')));
    window.addEventListener('unhandledrejection', event => handleGlobalError(event.reason instanceof Error ? event.reason : new Error(String(event.reason))));
    window.addEventListener('beforeunload', persistLocalSession);

    async function init() {
      if (!I18N[state.lang]) state.lang = 'en';
      el('languageSelect').value = state.lang;
      bindStaticEvents();
      setLoading(true);
      try {
        await prepareAuth();
        observeAuth(handleAuthState);
      } catch (error) {
        console.error(error);
        showAuthGate(error);
      }
    }

    async function handleAuthState(user) {
      state.authReady = true;
      if (!user) {
        clearRepositoryUser();
        state.user = null;
        state.data = null;
        showAuthGate();
        return;
      }
      try {
        assertAllowedGoogleAccount(user);
        state.user = user;
        await setRepositoryUser(user);
        hideAuthGate();
        await loadBootstrap(true);
      } catch (error) {
        console.error(error);
        await signOutCurrentUser().catch(() => {});
        showAuthGate(error);
      }
    }

    function showAuthGate(error = null) {
      setLoading(false);
      const gate = el('authGate');
      const shell = document.querySelector('.app-shell');
      if (shell) shell.hidden = true;
      if (!gate) return;
      gate.hidden = false;
      el('authTitle').textContent = t('signInTitle');
      el('authText').textContent = error?.code === 'auth/domain-not-allowed' ? t('wrongDomain') : t('signInText');
      const button = el('googleSignInBtn');
      button.textContent = t('signInGoogle');
      button.disabled = false;
    }

    function hideAuthGate() {
      const gate = el('authGate');
      const shell = document.querySelector('.app-shell');
      if (gate) gate.hidden = true;
      if (shell) shell.hidden = false;
      const signOutButton = el('signOutBtn');
      if (signOutButton) {
        signOutButton.hidden = false;
        signOutButton.textContent = t('signOut');
      }
    }

    async function startGoogleSignIn() {
      const button = el('googleSignInBtn');
      if (button) button.disabled = true;
      try {
        await signInWithGoogle();
      } catch (error) {
        console.error(error);
        showAuthGate(error);
        showToast(error.message || t('authCancelled'), true);
      } finally {
        if (button) button.disabled = false;
      }
    }

    async function signOutTracker() {
      if (state.ratingsDirty) await saveAllRatings().catch(() => {});
      persistLocalSession();
      clearRepositoryUser();
      await signOutCurrentUser();
      window.location.reload();
    }

    function bindStaticEvents() {
      el('googleSignInBtn')?.addEventListener('click', startGoogleSignIn);
      el('signOutBtn')?.addEventListener('click', signOutTracker);
      document.querySelectorAll('.nav-btn').forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.view)));
      el('languageSelect').addEventListener('change', event => {
        state.lang = event.target.value;
        safeStorageSet(LOCAL_KEYS.language, state.lang);
        persistLocalSession();
        renderAll();
      });
      el('profileSelect').addEventListener('change', async event => {
        const newId = event.target.value;
        if (state.ratingsDirty && !state.offline) {
          showToast(t('unsavedBeforeSwitch'));
          await saveAllRatings();
        }
        selectProfile(newId);
      });
    }

    async function loadBootstrap() {
      setLoading(true);
      try {
        if (!state.user) throw new Error('Google sign-in is required.');
        if (STATIC_BOOTSTRAP.catalogueError || !STATIC_BOOTSTRAP.skills.length) throw new Error(STATIC_BOOTSTRAP.catalogueError || 'Skill catalogue is unavailable.');
        let data;
        try {
          data = await serverRead('getBootstrapData', STATIC_BOOTSTRAP.skills);
          state.offline = false;
          state.lastServerError = '';
        } catch (cloudError) {
          console.warn('Cloud bootstrap failed; trying the signed-in local cache.', cloudError);
          data = loadCachedBootstrap();
          if (!data?.profiles?.length && !data?.ratings?.length) throw cloudError;
          state.offline = true;
          state.lastServerError = cloudError.message || String(cloudError);
        }
        state.data = normaliseBootstrap(data);
        await migrateLegacyDataIfNeeded();
        cacheBootstrap(state.data);
        finishBootstrap();
      } catch (error) {
        console.error(error);
        state.lastServerError = error.message || String(error);
        showLoadingError(error);
      }
    }

    async function migrateLegacyDataIfNeeded() {
      if ((state.data?.profiles || []).length) return;
      const legacy = loadLocalDatabase();
      const hasLegacy = ['profiles', 'ratings', 'matches', 'tactics'].some((key) => Array.isArray(legacy[key]) && legacy[key].length);
      if (!hasLegacy || !confirm(t('cloudMigrationPrompt'))) return;
      await server('replaceDatabase', legacy, sessionSnapshot());
      state.data = normaliseBootstrap(await serverRead('getBootstrapData', STATIC_BOOTSTRAP.skills));
      showToast(t('migrationComplete'));
    }

    function emptyLocalDatabase() {
      const now = new Date().toISOString();
      return { schemaVersion: 4, createdAt: now, updatedAt: now, profiles: [], ratings: [], matches: [], tactics: [] };
    }

    function normaliseLocalDatabase(value) {
      const source = value && typeof value === 'object' ? value : {};
      const database = {
        schemaVersion: 4,
        createdAt: typeof source.createdAt === 'string' ? source.createdAt : new Date().toISOString(),
        updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : new Date().toISOString(),
        profiles: Array.isArray(source.profiles) ? source.profiles : [],
        ratings: Array.isArray(source.ratings) ? source.ratings : [],
        matches: Array.isArray(source.matches) ? source.matches : [],
        tactics: Array.isArray(source.tactics) ? source.tactics : []
      };
      return JSON.parse(JSON.stringify(database));
    }

    function parseDatabaseCandidate(raw) {
      if (!raw) return null;
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        return normaliseLocalDatabase(parsed.database || parsed.data || parsed);
      } catch (_) {
        return null;
      }
    }

    function storageWorks() {
      try {
        const key = '__badminton_tracker_storage_test__';
        window.localStorage.setItem(key, '1');
        window.localStorage.removeItem(key);
        return true;
      } catch (error) {
        state.lastStorageError = error.message || String(error);
        return false;
      }
    }

    function loadLocalDatabase() {
      state.storageAvailable = storageWorks();
      if (!state.storageAvailable) return emptyLocalDatabase();
      const candidates = [
        parseDatabaseCandidate(safeStorageGet(LOCAL_KEYS.database, '')),
        parseDatabaseCandidate(safeStorageGet(LOCAL_KEYS.staging, '')),
        parseDatabaseCandidate(safeStorageGet(LOCAL_KEYS.backup, ''))
      ].filter(Boolean);
      if (candidates.length) {
        candidates.sort((a, b) => Date.parse(b.updatedAt || 0) - Date.parse(a.updatedAt || 0));
        const selected = candidates[0];
        persistLocalDatabase(selected, false);
        return selected;
      }
      const migrated = migrateLegacyDatabase();
      persistLocalDatabase(migrated, false);
      return migrated;
    }

    function migrateLegacyDatabase() {
      try {
        const legacy = JSON.parse(safeStorageGet(LOCAL_KEYS.legacyBootstrap, 'null'));
        const source = legacy && legacy.data ? legacy.data : legacy;
        if (source && ['profiles','ratings','matches','tactics'].some(key => Array.isArray(source[key]) && source[key].length)) {
          return normaliseLocalDatabase(source);
        }
      } catch (error) {
        console.warn('Legacy cache migration was skipped', error);
      }
      return emptyLocalDatabase();
    }

    function databaseFromState(data = state.data) {
      const current = data && typeof data === 'object' ? data : {};
      return normaliseLocalDatabase({
        schemaVersion: 4,
        createdAt: current.createdAt,
        updatedAt: new Date().toISOString(),
        profiles: current.profiles,
        ratings: current.ratings,
        matches: current.matches,
        tactics: current.tactics
      });
    }

    function persistLocalDatabase(database, keepPrevious = true) {
      const clean = normaliseLocalDatabase(database);
      clean.updatedAt = new Date().toISOString();
      if (!storageWorks()) {
        state.storageAvailable = false;
        return false;
      }
      const json = JSON.stringify(clean);
      const previous = safeStorageGet(LOCAL_KEYS.database, '');
      try {
        window.localStorage.setItem(LOCAL_KEYS.staging, json);
        if (keepPrevious && previous) window.localStorage.setItem(LOCAL_KEYS.backup, previous);
        window.localStorage.setItem(LOCAL_KEYS.database, json);
        window.localStorage.removeItem(LOCAL_KEYS.staging);
        state.storageAvailable = true;
        state.lastStorageError = '';
        return true;
      } catch (error) {
        console.error('Local database write failed', error);
        state.storageAvailable = false;
        state.lastStorageError = error.message || String(error);
        try { window.localStorage.removeItem(LOCAL_KEYS.backup); } catch (_) {}
        try {
          window.localStorage.setItem(LOCAL_KEYS.database, json);
          window.localStorage.removeItem(LOCAL_KEYS.staging);
          state.storageAvailable = true;
          state.lastStorageError = '';
          return true;
        } catch (_) {
          return false;
        }
      }
    }

    function buildBootstrapFromDatabase(database) {
      const clean = normaliseLocalDatabase(database);
      return Object.assign({}, clean, {
        app: STATIC_BOOTSTRAP.app || { name: t('appTitle'), version: '4.1.0' },
        user: state.user ? {
          uid: state.user.uid,
          email: state.user.email || '',
          displayName: state.user.displayName || state.user.email || t('googleAccount'),
          photoURL: state.user.photoURL || '',
          authenticated: true,
          privacyNote: t('localStorageNote')
        } : { displayName: t('googleAccount'), authenticated: false },
        databaseUrl: '',
        skills: STATIC_BOOTSTRAP.skills || []
      });
    }

    function normaliseBootstrap(data) {
      const clean = data && typeof data === 'object' ? data : {};
      ['profiles', 'ratings', 'matches', 'tactics', 'skills'].forEach(key => { if (!Array.isArray(clean[key])) clean[key] = []; });
      if (!clean.user) clean.user = { displayName: t('googleAccount'), privacyNote: t('localStorageNote') };
      if (!clean.app) clean.app = { name: t('appTitle'), version: '4.1.0' };
      return clean;
    }

    function finishBootstrap() {
      const storedExists = state.data.profiles.some(profile => profile.profileId === state.activeProfileId);
      state.activeProfileId = storedExists ? state.activeProfileId : (state.data.profiles[0]?.profileId || '');
      if (state.activeProfileId) safeStorageSet(LOCAL_KEYS.activeProfile, state.activeProfileId);
      loadRatingsForActiveProfile();
      resetScore(false);
      resetTactic(false);
      restoreLocalSession();
      renderAll();
      setLoading(false);
      if (!state.data.profiles.length) setView('profiles');
      if (state.ratingsDirty) {
        clearTimeout(state.saveTimer);
        state.saveTimer = setTimeout(saveAllRatings, 300);
      }
    }

    async function server(functionName, ...args) {
      if (!state.user) throw new Error('Google sign-in is required.');
      return repositoryAction(functionName, ...args);
    }

    async function serverRead(functionName, ...args) {
      return server(functionName, ...args);
    }

    function setLoading(isLoading) {
      const loading = el('loading');
      if (!loading) return;
      loading.classList.toggle('hidden', !isLoading);
      const title = el('loadingTitle');
      const text = el('loadingText');
      if (title) title.textContent = state.lang === 'en' ? 'Loading your tracker…' : state.lang === 'yue' ? '正在載入追蹤器…' : '正在加载追踪器…';
      if (text) text.textContent = state.lang === 'en' ? 'Signing in and retrieving your Firebase data…' : state.lang === 'yue' ? '正在登入並讀取 Firebase 資料…' : '正在登录并读取 Firebase 数据…';
    }

    function showLoadingError(error) {
      const loading = el('loading');
      loading.classList.remove('hidden');
      loading.innerHTML = `<div class="loader-card"><div style="font-size:46px">⚠️</div><h2>${esc(t('loadingError'))}</h2><p class="muted small">${esc(error.message || error)}</p><div class="recovery-actions"><button class="btn" id="retryBtn">${esc(t('retry'))}</button></div></div>`;
      el('retryBtn').addEventListener('click', () => window.location.reload());
    }

    async function reconnectApp(showMessage = true) {
      try {
        await server('healthCheck');
        state.offline = false;
        state.storageAvailable = true;
        state.lastServerError = '';
        renderStatusBanner();
        if (showMessage) showToast(t('storageRestored'));
        if (state.ratingsDirty) await saveAllRatings();
      } catch (error) {
        state.offline = true;
        state.lastServerError = error.message || String(error);
        renderStatusBanner();
        if (showMessage) showToast(error.message || t('storageUnavailable'), true);
      }
    }

    function renderStatusBanner() {
      const banner = el('statusBanner');
      if (!banner) return;
      if (!state.offline && state.storageAvailable && !state.renderingError) {
        banner.className = 'status-banner';
        banner.innerHTML = '';
        return;
      }
      banner.className = `status-banner show ${state.renderingError ? 'error' : ''}`;
      const message = state.renderingError ? t('unexpectedError') : (state.lastServerError || t('storageUnavailable'));
      banner.innerHTML = `<span>${esc(message)}</span><div class="btn-row"><button class="btn secondary" id="bannerExport">${esc(t('exportBackup'))}</button><button class="btn secondary" id="bannerReconnect">${esc(t('retryStorage'))}</button></div>`;
      el('bannerExport').addEventListener('click', exportBackup);
      el('bannerReconnect').addEventListener('click', () => reconnectApp(true));
    }

    function handleGlobalError(error) {
      console.error(error);
      persistLocalSession();
      if (state.renderingError) return;
      state.renderingError = true;
      renderStatusBanner();
    }

    function cloudCacheKey() {
      return `badmintonTrackerCloudCacheV4:${state.user?.uid || 'signed-out'}`;
    }

    function cloudSessionKey() {
      return `badmintonTrackerSessionV4:${state.user?.uid || 'signed-out'}`;
    }

    function cacheBootstrap(data) {
      const payload = JSON.stringify(databaseFromState(data));
      const saved = safeStorageSet(cloudCacheKey(), payload);
      if (!saved) renderStatusBanner();
      return saved;
    }

    function loadCachedBootstrap() {
      const cached = parseDatabaseCandidate(safeStorageGet(cloudCacheKey(), ''));
      return buildBootstrapFromDatabase(cached || emptyLocalDatabase());
    }

    function persistLocalSession() {
      try {
        const snapshot = sessionSnapshot();
        const saved = safeStorageSet(cloudSessionKey(), JSON.stringify(snapshot));
        scheduleCloudSessionSync(snapshot);
        if (!saved) requestAnimationFrame(renderStatusBanner);
      } catch (error) {
        console.warn('Unable to save local session', error);
        state.storageAvailable = false;
        state.lastStorageError = error.message || String(error);
        requestAnimationFrame(renderStatusBanner);
      }
    }

    function scheduleCloudSessionSync(snapshot) {
      if (!state.user || state.offline) return;
      clearTimeout(state.sessionSyncTimer);
      state.sessionSyncTimer = setTimeout(async () => {
        try {
          await server('saveSession', snapshot);
        } catch (error) {
          console.warn('Cloud session sync deferred', error);
          state.offline = true;
          state.lastServerError = error.message || String(error);
          renderStatusBanner();
        }
      }, 1500);
    }

    function restoreLocalSession() {
      try {
        const session = JSON.parse(safeStorageGet(cloudSessionKey(), safeStorageGet(LOCAL_KEYS.legacySession, 'null')) || 'null');
        if (!session || typeof session !== 'object') return;
        if (session.score && typeof session.score === 'object') state.score = normaliseScore(session.score);
        if (session.tactic && typeof session.tactic === 'object') state.tactic = normaliseTactic(session.tactic);
        if ((session.ratingsDirty || state.offline) && session.activeProfileId === state.activeProfileId && session.currentRatings) {
          state.currentRatings = session.currentRatings;
          state.ratingsDirty = Boolean(session.ratingsDirty);
        }
      } catch (error) {
        console.warn('Unable to restore local session', error);
      }
    }

    function setView(view) {
      state.activeView = view;
      document.querySelectorAll('.view').forEach(node => node.classList.toggle('active', node.id === `view-${view}`));
      document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
      if (view === 'tactics') requestAnimationFrame(renderTacticsBoard);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderAll() {
      document.documentElement.lang = state.lang === 'en' ? 'en' : state.lang === 'yue' ? 'zh-HK' : 'zh-CN';
      document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
      safeRender('header', renderHeader);
      safeRender('dashboard', renderDashboard);
      safeRender('skills', renderSkills);
      safeRender('score', renderScorekeeper);
      safeRender('tactics', renderTactics);
      safeRender('profiles', renderProfiles);
      setSyncState(state.ratingsDirty ? 'unsaved' : 'saved');
      renderStatusBanner();
      persistLocalSession();
    }

    function safeRender(section, renderFunction) {
      try {
        renderFunction();
      } catch (error) {
        console.error(`Render failed: ${section}`, error);
        state.renderingError = true;
        const root = el(`view-${section}`);
        if (root) root.innerHTML = `<div class="card"><h2>⚠️ ${esc(t('unexpectedError'))}</h2><p class="small muted">${esc(error.message || error)}</p><button class="btn" data-reload-section="${esc(section)}">${esc(t('reloadSection'))}</button></div>`;
        const button = root && root.querySelector('[data-reload-section]');
        if (button) button.addEventListener('click', () => { state.renderingError = false; renderAll(); });
      }
    }

    function renderHeader() {
      const user = state.data?.user;
      el('userLine').textContent = user?.email || user?.displayName || t('googleAccount');
      const select = el('profileSelect');
      const options = [`<option value="">${esc(t('noProfile'))}</option>`].concat((state.data?.profiles || []).map(profile => `<option value="${esc(profile.profileId)}" ${profile.profileId === state.activeProfileId ? 'selected' : ''}>${esc(profile.name)}</option>`));
      select.innerHTML = options.join('');
      select.value = state.activeProfileId || '';
      el('languageSelect').value = state.lang;
      const signOutButton = el('signOutBtn');
      if (signOutButton) signOutButton.textContent = t('signOut');
    }

    function activeProfile() {
      return state.data?.profiles?.find(profile => profile.profileId === state.activeProfileId) || null;
    }

    function selectProfile(profileId) {
      state.activeProfileId = profileId || '';
      if (profileId) safeStorageSet(LOCAL_KEYS.activeProfile, profileId);
      else safeStorageRemove(LOCAL_KEYS.activeProfile);
      loadRatingsForActiveProfile();
      if (!state.score) state.score = defaultScore();
      if (!state.tactic) state.tactic = defaultTactic();
      state.score.profileId = profileId || '';
      state.tactic.profileId = profileId || '';
      persistLocalSession();
      renderAll();
    }

    function loadRatingsForActiveProfile() {
      state.currentRatings = {};
      const profileRatings = (state.data?.ratings || []).filter(row => row.profileId === state.activeProfileId);
      profileRatings.forEach(row => {
        state.currentRatings[row.skillId] = {
          skillId: row.skillId,
          playerRating: numberRating(row.playerRating),
          coachRating: numberRating(row.coachRating),
          targetRating: numberRating(row.targetRating),
          notes: row.notes || ''
        };
      });
      state.ratingsDirty = false;
      clearTimeout(state.saveTimer);
    }

    function ratingFor(skillId) {
      if (!state.currentRatings[skillId]) {
        state.currentRatings[skillId] = { skillId, playerRating: 0, coachRating: 0, targetRating: 0, notes: '' };
      }
      return state.currentRatings[skillId];
    }

    function relevantSkills() {
      const profile = activeProfile();
      if (!profile) return [];
      return state.data.skills.filter(skill => skill.disciplines.includes('ALL') || skill.disciplines.includes(profile.discipline));
    }

    function numberRating(value) {
      const n = Number(value);
      return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.round(n))) : 0;
    }

    function primaryRating(profile, rating) {
      return profile?.profileType === 'student' ? rating.coachRating : rating.playerRating;
    }

    function average(values) {
      if (!values.length) return 0;
      return values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
    }

    function formatRating(value) { return Number(value || 0).toFixed(1); }

    function renderDashboard() {
      const root = el('view-dashboard');
      const profile = activeProfile();
      if (!profile) {
        root.innerHTML = `<div class="page-title"><div><h1>${esc(t('overview'))}</h1><p>${esc(t('overviewSub'))}</p></div></div><div class="empty"><div style="font-size:48px">🏸</div><h2>${esc(t('noProfile'))}</h2><p>${esc(t('createFirst'))}</p><button class="btn" data-go-profiles>${esc(t('createProfile'))}</button></div>`;
        root.querySelector('[data-go-profiles]').addEventListener('click', () => setView('profiles'));
        return;
      }
      const skills = relevantSkills();
      const ratings = skills.map(skill => ratingFor(skill.id));
      const playerAvg = average(ratings.map(r => r.playerRating));
      const coachAvg = average(ratings.map(r => r.coachRating));
      const targets = ratings.filter(r => r.targetRating > 0);
      const targetAvg = average(targets.map(r => r.targetRating));
      const reached = targets.filter(r => primaryRating(profile, r) >= r.targetRating).length;
      const gaps = skills.map(skill => {
        const rating = ratingFor(skill.id);
        return { skill, rating, gap: Math.max(0, rating.targetRating - primaryRating(profile, rating)) };
      }).filter(item => item.rating.targetRating > 0 && item.gap > 0).sort((a,b) => b.gap - a.gap || a.skill.name[state.lang].localeCompare(b.skill.name[state.lang], locale())).slice(0, 7);
      const categoryRows = CATEGORY_KEYS.map(category => {
        const categorySkills = skills.filter(skill => skill.category === category);
        if (!categorySkills.length) return '';
        const value = average(categorySkills.map(skill => primaryRating(profile, ratingFor(skill.id))));
        return `<div class="progress-row"><span>${esc(t(category))}</span><div class="bar"><span style="width:${value * 10}%"></span></div><strong>${formatRating(value)}</strong></div>`;
      }).join('');
      root.innerHTML = `
        <div class="page-title"><div><h1>${esc(t('overview'))}</h1><p>${esc(profile.name)} · ${esc(t(profile.discipline))} · ${skills.length} ${esc(t('techniques'))}</p></div><div class="sync-indicator" id="dashboardSync"><span class="sync-dot"></span><span>${esc(t('synced'))}</span></div></div>
        <div class="grid stats">
          ${statCard(playerAvg, t('playerAverage'))}${statCard(coachAvg, t('coachAverage'))}${statCard(targetAvg, t('targetAverage'))}${statCard(`${reached}/${targets.length}`, t('targetsReached'), false)}
        </div>
        <div class="grid two" style="margin-top:14px">
          <div class="card"><h2>${esc(t('categoryProgress'))}</h2>${categoryRows || `<p class="muted">—</p>`}</div>
          <div class="card"><h2>${esc(t('developmentPriorities'))}</h2>${gaps.length ? `<div class="gap-list">${gaps.map(item => `<div class="gap-item"><div><strong>${esc(item.skill.name[state.lang])}</strong><span class="small muted">${esc(t(item.skill.category))} · ${esc(t('primary'))} ${primaryRating(profile,item.rating)} → ${item.rating.targetRating}</span></div><span class="pill warn">${esc(t('gap'))} ${item.gap}</span></div>`).join('')}</div>` : `<div class="empty">${esc(t('noTargets'))}</div>`}</div>
        </div>`;
    }

    function statCard(value, label, numeric = true) {
      return `<div class="card"><div class="stat-value">${numeric ? formatRating(value) : esc(value)}</div><div class="stat-label">${esc(label)}</div></div>`;
    }

    function renderSkills() {
      const root = el('view-skills');
      const profile = activeProfile();
      if (!profile) {
        root.innerHTML = `<div class="page-title"><div><h1>${esc(t('skillsTitle'))}</h1><p>${esc(t('skillsSub'))}</p></div></div><div class="empty"><h2>${esc(t('noProfile'))}</h2><button class="btn" data-go-profiles>${esc(t('createProfile'))}</button></div>`;
        root.querySelector('[data-go-profiles]').addEventListener('click', () => setView('profiles'));
        return;
      }
      const all = relevantSkills();
      const query = state.skillSearch.trim().toLocaleLowerCase(locale());
      const filtered = all.filter(skill => {
        const categoryMatch = state.category === 'all' || skill.category === state.category;
        const haystack = `${skill.name[state.lang]} ${skill.description[state.lang]} ${t(skill.category)}`.toLocaleLowerCase(locale());
        return categoryMatch && (!query || haystack.includes(query));
      });
      const categories = ['all'].concat(CATEGORY_KEYS.filter(category => all.some(skill => skill.category === category)));
      root.innerHTML = `
        <div class="page-title"><div><h1>${esc(t('skillsTitle'))}</h1><p>${esc(t('skillsSub'))}</p></div><div class="btn-row"><div class="sync-indicator" id="skillSync"><span class="sync-dot"></span><span>${esc(state.ratingsDirty ? t('unsaved') : t('synced'))}</span></div><button class="btn secondary" id="saveRatingsBtn">${esc(t('saveNow'))}</button></div></div>
        <details class="scale"><summary>${esc(t('ratingScale'))}</summary><div class="scale-grid">${Array.from({length:11},(_,i)=>`<div class="scale-item">${esc(t(`scale${i}`))}</div>`).join('')}</div></details>
        <div class="filters"><div class="filter-card"><div class="search-row"><input type="search" id="skillSearch" value="${esc(state.skillSearch)}" placeholder="${esc(t('searchSkills'))}"><span class="pill">${filtered.length}/${all.length}</span></div><div class="filter-row">${categories.map(category => `<button class="filter-chip ${state.category === category ? 'active' : ''}" data-category="${category}">${esc(category === 'all' ? t('allCategories') : t(category))}</button>`).join('')}</div></div></div>
        <div class="skill-list">${filtered.length ? filtered.map(renderSkillCard).join('') : `<div class="empty">${esc(t('noSkills'))}</div>`}</div>`;
      el('saveRatingsBtn').addEventListener('click', saveAllRatings);
      el('skillSearch').addEventListener('input', event => {
        state.skillSearch = event.target.value;
        const caret = event.target.selectionStart || state.skillSearch.length;
        renderSkills();
        requestAnimationFrame(() => { const search = el('skillSearch'); if (search) { search.focus(); search.setSelectionRange(caret, caret); } });
      });
      root.querySelectorAll('[data-category]').forEach(btn => btn.addEventListener('click', () => { state.category = btn.dataset.category; renderSkills(); }));
      root.querySelectorAll('[data-rating-skill]').forEach(input => input.addEventListener('input', handleRatingInput));
      root.querySelectorAll('[data-note-skill]').forEach(input => input.addEventListener('input', handleNoteInput));
    }

    function renderSkillCard(skill) {
      const r = ratingFor(skill.id);
      return `<article class="skill-card" data-skill-card="${esc(skill.id)}">
        <div class="skill-head"><div><span class="pill">${esc(t(skill.category))}</span><h3>${esc(skill.name[state.lang])}</h3><p class="skill-desc">${esc(skill.description[state.lang])}</p></div><a class="tutorial-link" href="${esc(skill.videoUrl)}" target="_blank" rel="noopener noreferrer">▶ ${esc(t('tutorial'))}</a></div>
        <div class="rating-grid">
          ${ratingBox(skill.id, 'playerRating', t('playerRating'), r.playerRating)}
          ${ratingBox(skill.id, 'coachRating', t('coachRating'), r.coachRating)}
          ${ratingBox(skill.id, 'targetRating', t('targetRating'), r.targetRating)}
        </div>
        <textarea class="skill-note" data-note-skill="${esc(skill.id)}" placeholder="${esc(t('notes'))}">${esc(r.notes)}</textarea>
      </article>`;
    }

    function ratingBox(skillId, field, label, value) {
      return `<div class="rating-box"><div class="rating-label"><span>${esc(label)}</span><span class="rating-value" id="value-${field}-${esc(skillId)}">${value}</span></div><input type="range" min="0" max="10" step="1" value="${value}" data-rating-skill="${esc(skillId)}" data-rating-field="${field}" aria-label="${esc(label)}"></div>`;
    }

    function handleRatingInput(event) {
      const skillId = event.target.dataset.ratingSkill;
      const field = event.target.dataset.ratingField;
      const value = numberRating(event.target.value);
      ratingFor(skillId)[field] = value;
      const display = el(`value-${field}-${skillId}`);
      if (display) display.textContent = value;
      markRatingsDirty();
    }

    function handleNoteInput(event) {
      ratingFor(event.target.dataset.noteSkill).notes = event.target.value;
      markRatingsDirty();
    }

    function markRatingsDirty() {
      state.ratingsDirty = true;
      setSyncState('unsaved');
      persistLocalSession();
      clearTimeout(state.saveTimer);
      state.saveTimer = setTimeout(saveAllRatings, 500);
    }

    async function saveAllRatings() {
      const profile = activeProfile();
      if (!profile || !state.ratingsDirty) return;
      clearTimeout(state.saveTimer);
      setSyncState('saving');
      try {
        relevantSkills().forEach(skill => ratingFor(skill.id));
        const payload = Object.values(state.currentRatings);
        const saved = await server('saveRatings', profile.profileId, payload);
        state.data.ratings = state.data.ratings.filter(row => row.profileId !== profile.profileId).concat(saved);
        state.ratingsDirty = false;
        cacheBootstrap(state.data);
        persistLocalSession();
        setSyncState('saved');
      } catch (error) {
        console.error(error);
        state.offline = true;
        state.lastServerError = error.message || String(error);
        persistLocalSession();
        setSyncState('error');
        renderStatusBanner();
        showToast(error.message, true);
      }
    }

    function setSyncState(status) {
      document.querySelectorAll('.sync-indicator').forEach(node => {
        node.classList.remove('saving','saved','error');
        if (status === 'saving') node.classList.add('saving');
        if (status === 'saved') node.classList.add('saved');
        if (status === 'error') node.classList.add('error');
        const label = node.querySelector('span:last-child');
        if (label) label.textContent = status === 'saving' ? t('saving') : status === 'saved' ? t('synced') : status === 'error' ? t('saveFailed') : t('unsaved');
      });
    }

    function matchTypeForDiscipline(discipline) {
      return ['MD', 'WD', 'XD_M', 'XD_W'].includes(discipline) ? 'doubles' : 'singles';
    }

    function defaultScore() {
      const profile = activeProfile();
      const discipline = profile?.discipline || 'MS';
      const matchType = matchTypeForDiscipline(discipline);
      const sideA = profile?.name || t('sideA');
      const sideB = t('sideB');
      return {
        matchId: uid(),
        profileId: profile?.profileId || '',
        discipline,
        matchType,
        bestOf: 3,
        targetPoints: 21,
        winByTwo: true,
        pointCap: 30,
        sideA,
        sideB,
        players: matchType === 'doubles' ? [[sideA, 'A2'], [sideB, 'B2']] : [[sideA], [sideB]],
        points: [0, 0],
        gamesWon: [0, 0],
        completedGames: [],
        currentGameRallies: [],
        rallyLog: [],
        positions: [[0, 1], [0, 1]],
        serverSide: 0,
        serverPlayer: 0,
        receiverPlayer: 0,
        initialServerSide: 0,
        initialServerPlayer: 0,
        initialReceiverPlayer: 0,
        phase: 'setup',
        completed: false,
        history: [],
        displaySwapped: false,
        winner: '',
        startedAt: new Date().toISOString(),
        notes: ''
      };
    }

    function normaliseScore(value) {
      const base = defaultScore();
      const source = value && typeof value === 'object' ? value : {};
      const merged = Object.assign(base, source);
      merged.matchId = source.matchId || uid();
      merged.matchType = ['singles', 'doubles'].includes(source.matchType) ? source.matchType : matchTypeForDiscipline(source.discipline || base.discipline);
      merged.bestOf = [1, 3, 5].includes(Number(source.bestOf)) ? Number(source.bestOf) : 3;
      merged.targetPoints = clampInt(source.targetPoints, 1, 99, 21);
      merged.pointCap = clampInt(source.pointCap, 0, 199, merged.targetPoints + 9);
      merged.winByTwo = source.winByTwo !== false;
      merged.points = normalisePair(source.points, [0, 0]);
      merged.gamesWon = normalisePair(source.gamesWon, [0, 0]);
      merged.completedGames = Array.isArray(source.completedGames) ? source.completedGames : [];
      merged.currentGameRallies = Array.isArray(source.currentGameRallies) ? source.currentGameRallies : [];
      merged.rallyLog = Array.isArray(source.rallyLog) ? source.rallyLog : [];
      merged.positions = Array.isArray(source.positions) && source.positions.length === 2 ? source.positions.map(pair => normalisePair(pair, [0, 1])) : [[0, 1], [0, 1]];
      merged.history = Array.isArray(source.history) ? source.history.slice(-300) : [];
      merged.phase = ['setup', 'playing', 'betweenGames', 'completed'].includes(source.phase) ? source.phase : 'setup';
      merged.completed = merged.phase === 'completed' || source.completed === true;
      const expected = merged.matchType === 'doubles' ? 2 : 1;
      merged.players = [0, 1].map(side => {
        const supplied = Array.isArray(source.players?.[side]) ? source.players[side] : [];
        const fallback = side === 0 ? merged.sideA : merged.sideB;
        return Array.from({ length: expected }, (_, index) => supplied[index] || (index === 0 ? fallback : `${side === 0 ? 'A' : 'B'}${index + 1}`));
      });
      return merged;
    }

    function normalisePair(value, fallback) {
      return Array.isArray(value) && value.length >= 2 ? [Number(value[0]) || 0, Number(value[1]) || 0] : fallback.slice();
    }

    function clampInt(value, min, max, fallback) {
      const number = Number(value);
      return Number.isFinite(number) ? Math.max(min, Math.min(max, Math.round(number))) : fallback;
    }

    function resetScore(confirmFirst = true) {
      if (confirmFirst && !confirm(t('startNewConfirm'))) return;
      state.score = defaultScore();
      persistLocalSession();
      renderScorekeeper();
    }

    function scoreSnapshot() {
      const copy = JSON.parse(JSON.stringify(state.score));
      delete copy.history;
      return copy;
    }

    function pushScoreHistory() {
      state.score.history.push(scoreSnapshot());
      if (state.score.history.length > 300) state.score.history.shift();
    }

    function scorePlayerName(side, playerIndex) {
      return state.score.players?.[side]?.[playerIndex] || (side === 0 ? state.score.sideA : state.score.sideB);
    }

    function servingCourt() {
      return state.score.points[state.score.serverSide] % 2 === 0 ? 0 : 1;
    }

    function configureServiceForGame() {
      const score = state.score;
      const servingSide = Number(score.initialServerSide) === 1 ? 1 : 0;
      const receivingSide = 1 - servingSide;
      const serverPlayer = score.matchType === 'doubles' ? clampInt(score.initialServerPlayer, 0, 1, 0) : 0;
      const receiverPlayer = score.matchType === 'doubles' ? clampInt(score.initialReceiverPlayer, 0, 1, 0) : 0;
      score.positions = [[0, 1], [0, 1]];
      if (score.matchType === 'doubles') {
        score.positions[servingSide] = serverPlayer === 0 ? [0, 1] : [1, 0];
        score.positions[receivingSide] = receiverPlayer === 0 ? [0, 1] : [1, 0];
      }
      score.serverSide = servingSide;
      score.serverPlayer = serverPlayer;
      score.receiverPlayer = receiverPlayer;
    }

    function validateScoreSetup() {
      const score = state.score;
      const names = [score.sideA, score.sideB].concat(score.players.flat());
      if (names.some(name => !String(name || '').trim())) {
        showToast(t('requiredName'), true);
        return false;
      }
      if (score.pointCap > 0 && score.pointCap < score.targetPoints) {
        score.pointCap = score.targetPoints;
      }
      return true;
    }

    function startScoreGame() {
      if (!validateScoreSetup()) return;
      pushScoreHistory();
      state.score.points = [0, 0];
      state.score.currentGameRallies = [];
      configureServiceForGame();
      state.score.phase = 'playing';
      if (!state.score.startedAt) state.score.startedAt = new Date().toISOString();
      persistLocalSession();
      renderScorekeeper();
    }

    function currentServiceInfo() {
      const score = state.score;
      const receivingSide = 1 - score.serverSide;
      return {
        serverSide: score.serverSide,
        serverPlayer: score.serverPlayer,
        serverName: scorePlayerName(score.serverSide, score.serverPlayer),
        receiverSide: receivingSide,
        receiverPlayer: score.receiverPlayer,
        receiverName: scorePlayerName(receivingSide, score.receiverPlayer),
        court: servingCourt()
      };
    }

    function awardPoint(side) {
      const score = state.score;
      if (score.phase !== 'playing' || score.completed) return;
      pushScoreHistory();
      const before = currentServiceInfo();
      const oldServerSide = score.serverSide;
      score.points[side] += 1;

      if (score.matchType === 'doubles') {
        if (side === oldServerSide) {
          score.positions[side] = [score.positions[side][1], score.positions[side][0]];
        } else {
          score.serverSide = side;
          score.serverPlayer = score.positions[side][score.points[side] % 2 === 0 ? 0 : 1];
        }
        const receiverSide = 1 - score.serverSide;
        const court = score.points[score.serverSide] % 2 === 0 ? 0 : 1;
        score.receiverPlayer = score.positions[receiverSide][court];
      } else {
        score.serverSide = side;
        score.serverPlayer = 0;
        score.receiverPlayer = 0;
      }

      const after = currentServiceInfo();
      const rally = {
        game: score.completedGames.length + 1,
        rally: score.currentGameRallies.length + 1,
        pointWinner: side,
        score: score.points.slice(),
        serverBefore: before.serverName,
        receiverBefore: before.receiverName,
        serverAfter: after.serverName,
        receiverAfter: after.receiverName,
        recordedAt: new Date().toISOString()
      };
      score.currentGameRallies.push(rally);
      score.rallyLog.push(rally);

      const winner = gameWinner(score.points[0], score.points[1]);
      if (winner !== null) completeCurrentGame(winner);
      persistLocalSession();
      renderScorekeeper();
    }

    function completeCurrentGame(winner) {
      const score = state.score;
      score.completedGames.push(score.points.slice());
      score.gamesWon[winner] += 1;
      const winsNeeded = Math.floor(score.bestOf / 2) + 1;
      if (score.gamesWon[winner] >= winsNeeded) {
        score.phase = 'completed';
        score.completed = true;
        score.winner = winner === 0 ? score.sideA : score.sideB;
        return;
      }
      score.phase = 'betweenGames';
      score.points = [0, 0];
      score.currentGameRallies = [];
      score.initialServerSide = winner;
      if (score.matchType === 'doubles') {
        score.initialServerPlayer = score.positions[winner][0];
        score.initialReceiverPlayer = score.positions[1 - winner][0];
      } else {
        score.initialServerPlayer = 0;
        score.initialReceiverPlayer = 0;
      }
    }

    function removePoint(side) {
      const last = state.score.rallyLog[state.score.rallyLog.length - 1];
      if (!last || Number(last.pointWinner) !== Number(side)) {
        showToast(t('correctLastPoint'));
        return;
      }
      undoScore();
    }

    function gameWinner(a, b) {
      const score = state.score;
      if (score.pointCap > 0) {
        if (a >= score.pointCap) return 0;
        if (b >= score.pointCap) return 1;
      }
      if (a < score.targetPoints && b < score.targetPoints) return null;
      if (!score.winByTwo) return a > b ? 0 : 1;
      if (a - b >= 2) return 0;
      if (b - a >= 2) return 1;
      return null;
    }

    function undoScore() {
      const previous = state.score.history.pop();
      if (!previous) return;
      const remainingHistory = state.score.history;
      state.score = normaliseScore(previous);
      state.score.history = remainingHistory;
      persistLocalSession();
      renderScorekeeper();
    }

    function scoreOrder() {
      return state.score.displaySwapped ? [1, 0] : [0, 1];
    }

    function gameLabel(number) {
      if (state.lang === 'en') return `Game ${number}`;
      return `第 ${number} ${state.lang === 'yue' ? '局' : '局'}`;
    }

    function scoreDisciplineOptions(selected, matchType) {
      const allowed = matchType === 'doubles' ? ['MD', 'WD', 'XD_M', 'XD_W'] : ['MS', 'WS'];
      return allowed.map(code => `<option value="${code}" ${code === selected ? 'selected' : ''}>${esc(t(code))}</option>`).join('');
    }

    function playerOptions(side, selected) {
      return state.score.players[side].map((name, index) => `<option value="${index}" ${Number(selected) === index ? 'selected' : ''}>${esc(name)}</option>`).join('');
    }

    function renderScorekeeper() {
      const root = el('view-score');
      if (!state.score) state.score = defaultScore();
      state.score = normaliseScore(state.score);
      const score = state.score;
      const [left, right] = scoreOrder();
      const sides = [score.sideA, score.sideB];
      const completedGames = score.completedGames.map(game => `${game[0]}–${game[1]}`).join(', ') || '—';
      const setupLocked = score.phase !== 'setup';
      const serviceSetup = score.phase === 'setup' || score.phase === 'betweenGames';
      const currentGame = score.completed ? Math.max(1, score.completedGames.length) : score.completedGames.length + 1;
      const formatText = `${score.bestOf === 1 ? t('bestOf1') : score.bestOf === 3 ? t('bestOf3') : t('bestOf5')} · ${score.targetPoints} ${t('pointsPerGame').toLowerCase()}${score.winByTwo ? ` · ${t('winByTwo')}` : ''}${score.pointCap ? ` · cap ${score.pointCap}` : ''}`;
      root.innerHTML = `
        <div class="page-title"><div><h1>${esc(t('scoreTitle'))}</h1><p>${esc(formatText)}</p></div></div>
        <div class="card">
          <div class="score-config">
            <div class="field"><label>${esc(t('matchFormat'))}</label><select id="bestOfSelect" ${setupLocked ? 'disabled' : ''}><option value="1" ${score.bestOf===1?'selected':''}>${esc(t('bestOf1'))}</option><option value="3" ${score.bestOf===3?'selected':''}>${esc(t('bestOf3'))}</option><option value="5" ${score.bestOf===5?'selected':''}>${esc(t('bestOf5'))}</option></select></div>
            <div class="field"><label>${esc(t('pointsPerGame'))}</label><input type="number" id="targetPointsInput" min="1" max="99" value="${score.targetPoints}" ${setupLocked ? 'disabled' : ''}></div>
            <div class="field"><label>${esc(t('pointCap'))}</label><input type="number" id="pointCapInput" min="0" max="199" value="${score.pointCap}" ${setupLocked ? 'disabled' : ''}></div>
            <div class="field"><label>${esc(t('winByTwo'))}</label><label class="toggle-row"><input type="checkbox" id="winByTwoInput" ${score.winByTwo ? 'checked' : ''} ${setupLocked ? 'disabled' : ''}><span>${esc(t('winByTwo'))}</span></label></div>
            <div class="field"><label>${esc(t('matchType'))}</label><select id="matchTypeSelect" ${setupLocked ? 'disabled' : ''}><option value="singles" ${score.matchType==='singles'?'selected':''}>${esc(t('singlesGame'))}</option><option value="doubles" ${score.matchType==='doubles'?'selected':''}>${esc(t('doublesGame'))}</option></select></div>
            <div class="field"><label>${esc(t('discipline'))}</label><select id="scoreDiscipline" ${setupLocked ? 'disabled' : ''}>${scoreDisciplineOptions(score.discipline, score.matchType)}</select></div>
            <div class="field"><label>${esc(t('sideA'))}</label><input type="text" id="sideAName" value="${esc(score.sideA)}" ${setupLocked ? 'disabled' : ''}></div>
            <div class="field"><label>${esc(t('sideB'))}</label><input type="text" id="sideBName" value="${esc(score.sideB)}" ${setupLocked ? 'disabled' : ''}></div>
            ${score.matchType === 'doubles' ? `
              <div class="field"><label>${esc(t('playerA1'))}</label><input type="text" id="playerA1" value="${esc(score.players[0][0])}" ${setupLocked ? 'disabled' : ''}></div>
              <div class="field"><label>${esc(t('playerA2'))}</label><input type="text" id="playerA2" value="${esc(score.players[0][1])}" ${setupLocked ? 'disabled' : ''}></div>
              <div class="field"><label>${esc(t('playerB1'))}</label><input type="text" id="playerB1" value="${esc(score.players[1][0])}" ${setupLocked ? 'disabled' : ''}></div>
              <div class="field"><label>${esc(t('playerB2'))}</label><input type="text" id="playerB2" value="${esc(score.players[1][1])}" ${setupLocked ? 'disabled' : ''}></div>` : ''}
          </div>
          ${setupLocked && score.phase !== 'betweenGames' ? `<p class="small muted">${esc(t('setupLocked'))}</p>` : ''}
          ${serviceSetup ? renderServiceSetup(currentGame) : renderLiveServicePanel()}
          <div class="scoreboard">
            ${renderScoreSide(left, sides[left])}<div class="score-divider">VS</div>${renderScoreSide(right, sides[right])}
          </div>
          <div class="match-banner ${score.completed ? 'show' : ''}">${esc(t('matchWinner'))}: ${esc(score.winner)}</div>
          <div class="btn-row" style="justify-content:center;margin-top:12px"><button class="btn ghost" id="undoScore" ${score.history.length ? '' : 'disabled'}>${esc(t('undo'))}</button><button class="btn ghost" id="swapScore">${esc(t('swapDisplay'))}</button><button class="btn secondary" id="newScore">${esc(t('newMatch'))}</button><button class="btn" id="saveMatchBtn">${esc(t('saveMatch'))}</button></div>
          <div style="text-align:center;margin-top:12px"><span class="pill">${esc(t('gameScore'))}: ${score.gamesWon[0]}–${score.gamesWon[1]}</span> <span class="pill">${esc(completedGames)}</span> <span class="pill">${esc(gameLabel(currentGame))}</span></div>
        </div>
        <div class="card" style="margin-top:14px"><h2>${esc(t('rallyPattern'))}</h2><p class="muted">${esc(t('rallyPatternSub'))}</p>${renderRallyPattern()}</div>
        <div class="card" style="margin-top:14px"><h2>${esc(t('matchHistory'))}</h2>${renderMatchHistory()}</div>`;

      bindScoreSetupEvents(setupLocked, serviceSetup);
      root.querySelectorAll('[data-score-plus]').forEach(btn => btn.addEventListener('click', () => awardPoint(Number(btn.dataset.scorePlus))));
      root.querySelectorAll('[data-score-minus]').forEach(btn => btn.addEventListener('click', () => removePoint(Number(btn.dataset.scoreMinus))));
      el('undoScore').addEventListener('click', undoScore);
      el('swapScore').addEventListener('click', () => { score.displaySwapped = !score.displaySwapped; persistLocalSession(); renderScorekeeper(); });
      el('newScore').addEventListener('click', () => resetScore(true));
      el('saveMatchBtn').addEventListener('click', saveCurrentMatch);
    }

    function bindScoreSetupEvents(setupLocked, serviceSetup) {
      const score = state.score;
      const update = () => { persistLocalSession(); renderScorekeeper(); };
      if (!setupLocked) {
        el('bestOfSelect').addEventListener('change', event => { score.bestOf = Number(event.target.value); update(); });
        el('targetPointsInput').addEventListener('change', event => { const oldTarget = score.targetPoints; score.targetPoints = clampInt(event.target.value, 1, 99, 21); if (score.pointCap === oldTarget + 9 || (score.pointCap && score.pointCap < score.targetPoints)) score.pointCap = Math.min(199, score.targetPoints + 9); update(); });
        el('pointCapInput').addEventListener('change', event => { score.pointCap = clampInt(event.target.value, 0, 199, score.targetPoints + 9); update(); });
        el('winByTwoInput').addEventListener('change', event => { score.winByTwo = event.target.checked; update(); });
        el('matchTypeSelect').addEventListener('change', event => {
          score.matchType = event.target.value;
          score.discipline = score.matchType === 'doubles' ? 'MD' : 'MS';
          score.players = score.matchType === 'doubles' ? [[score.sideA || t('sideA'), 'A2'], [score.sideB || t('sideB'), 'B2']] : [[score.sideA || t('sideA')], [score.sideB || t('sideB')]];
          score.initialServerPlayer = 0;
          score.initialReceiverPlayer = 0;
          update();
        });
        el('scoreDiscipline').addEventListener('change', event => { score.discipline = event.target.value; update(); });
        el('sideAName').addEventListener('change', event => { score.sideA = event.target.value.trim() || t('sideA'); if (score.matchType === 'singles') score.players[0][0] = score.sideA; update(); });
        el('sideBName').addEventListener('change', event => { score.sideB = event.target.value.trim() || t('sideB'); if (score.matchType === 'singles') score.players[1][0] = score.sideB; update(); });
        if (score.matchType === 'doubles') {
          ['playerA1','playerA2','playerB1','playerB2'].forEach((id, index) => el(id).addEventListener('change', event => {
            const side = index < 2 ? 0 : 1;
            const player = index % 2;
            score.players[side][player] = event.target.value.trim();
            update();
          }));
        }
      }
      if (serviceSetup) {
        const sideSelect = el('initialServerSide');
        if (sideSelect) sideSelect.addEventListener('change', event => { score.initialServerSide = Number(event.target.value); score.initialServerPlayer = 0; score.initialReceiverPlayer = 0; update(); });
        el('initialServerPlayer').addEventListener('change', event => { score.initialServerPlayer = Number(event.target.value); persistLocalSession(); });
        el('initialReceiverPlayer').addEventListener('change', event => { score.initialReceiverPlayer = Number(event.target.value); persistLocalSession(); });
        el('startGameBtn').addEventListener('click', startScoreGame);
      }
    }

    function renderServiceSetup(currentGame) {
      const score = state.score;
      const receivingSide = 1 - score.initialServerSide;
      return `<div class="service-panel"><strong>${score.phase === 'betweenGames' ? esc(t('awaitingNextGame')) : esc(t('gameReady'))}</strong><div class="score-config">
        <div class="field"><label>${esc(t('initialServerSide'))}</label><select id="initialServerSide" ${score.phase === 'betweenGames' ? 'disabled' : ''}><option value="0" ${score.initialServerSide===0?'selected':''}>${esc(score.sideA)}</option><option value="1" ${score.initialServerSide===1?'selected':''}>${esc(score.sideB)}</option></select></div>
        <div class="field"><label>${esc(t('initialServer'))}</label><select id="initialServerPlayer">${playerOptions(score.initialServerSide, score.initialServerPlayer)}</select></div>
        <div class="field"><label>${esc(t('initialReceiver'))}</label><select id="initialReceiverPlayer">${playerOptions(receivingSide, score.initialReceiverPlayer)}</select></div>
        <div class="field"><label>${esc(gameLabel(currentGame))}</label><button class="btn" id="startGameBtn">${esc(score.phase === 'betweenGames' ? t('startNextGame') : t('startMatch'))}</button></div>
      </div></div>`;
    }

    function renderLiveServicePanel() {
      const score = state.score;
      if (score.phase !== 'playing') return '';
      const info = currentServiceInfo();
      const courtText = info.court === 0 ? t('rightCourt') : t('leftCourt');
      return `<div class="service-panel"><strong>${esc(t('serviceOrder'))}</strong><div class="service-summary"><span class="pill warn">🏸 ${esc(info.serverName)}</span><span>${esc(t('serverToReceiver'))}</span><span class="pill">${esc(info.receiverName)}</span><span class="pill">${esc(courtText)}</span></div>${score.matchType === 'doubles' ? renderCourtPositions() : ''}</div>`;
    }

    function renderCourtPositions() {
      const score = state.score;
      return `<div class="court-positions">${[0,1].map(side => `<div class="court-position-card"><strong>${esc(side === 0 ? score.sideA : score.sideB)}</strong><div>${esc(t('rightSide'))}: ${esc(scorePlayerName(side, score.positions[side][0]))}</div><div>${esc(t('leftSide'))}: ${esc(scorePlayerName(side, score.positions[side][1]))}</div></div>`).join('')}</div>`;
    }

    function renderScoreSide(index, name) {
      const score = state.score;
      const serving = score.phase === 'playing' && score.serverSide === index;
      const winsNeeded = Math.floor(score.bestOf / 2) + 1;
      const lastRally = score.rallyLog[score.rallyLog.length - 1];
      const canMinus = lastRally && Number(lastRally.pointWinner) === index && score.history.length;
      return `<div class="score-side ${serving ? 'serving' : ''}"><div class="score-name">${esc(name || (index === 0 ? t('sideA') : t('sideB')))}</div><div class="small muted">${serving ? `${esc(t('serving'))} · ${esc(servingCourt() === 0 ? t('rightCourt') : t('leftCourt'))}` : '&nbsp;'}</div><div class="point-score">${score.points[index]}</div><div class="games-won">${Array.from({length:winsNeeded},(_,i)=>`<span class="game-dot ${i < score.gamesWon[index] ? 'won' : ''}"></span>`).join('')}</div><div class="score-actions" style="margin-top:14px"><button class="point-btn" data-score-plus="${index}" ${score.phase !== 'playing' ? 'disabled' : ''}>+1</button><button class="minus-btn" data-score-minus="${index}" ${canMinus ? '' : 'disabled'}>↶</button></div></div>`;
    }

    function scorePatternStats() {
      const rallies = state.score.rallyLog;
      let currentSide = null, currentRun = 0, longest = [0, 0], leadChanges = 0, previousLeader = null, previousGame = null;
      rallies.forEach(rally => {
        if (rally.game !== previousGame) {
          currentSide = null;
          currentRun = 0;
          previousLeader = null;
          previousGame = rally.game;
        }
        if (rally.pointWinner === currentSide) currentRun += 1;
        else { currentSide = rally.pointWinner; currentRun = 1; }
        longest[currentSide] = Math.max(longest[currentSide], currentRun);
        const leader = rally.score[0] === rally.score[1] ? null : (rally.score[0] > rally.score[1] ? 0 : 1);
        if (leader !== null && previousLeader !== null && leader !== previousLeader) leadChanges += 1;
        if (leader !== null) previousLeader = leader;
      });
      return { currentSide, currentRun, longest, leadChanges };
    }

    function renderRallyPattern() {
      const rallies = state.score.rallyLog;
      if (!rallies.length) return `<div class="empty">${esc(t('noRallies'))}</div>`;
      const stats = scorePatternStats();
      const currentRunText = stats.currentSide === null ? '—' : `${stats.currentSide === 0 ? state.score.sideA : state.score.sideB} × ${stats.currentRun}`;
      const chips = rallies.map(rally => `<span class="rally-chip ${rally.pointWinner === 0 ? 'a' : 'b'}" title="${esc(gameLabel(rally.game))} ${rally.score[0]}–${rally.score[1]}">${rally.pointWinner === 0 ? 'A' : 'B'}</span>`).join('');
      const rows = rallies.slice().reverse().slice(0, 100).map(rally => {
        const serviceChanged = rally.serverBefore && rally.serverAfter && rally.serverBefore !== rally.serverAfter;
        return `<tr><td>${rally.game}.${rally.rally}</td><td>${esc(rally.pointWinner === 0 ? state.score.sideA : state.score.sideB)}</td><td>${rally.score[0]}–${rally.score[1]}</td><td>${esc(rally.serverBefore || '—')} → ${esc(rally.receiverBefore || '—')}</td><td>${serviceChanged ? '<span class="pill warn">↔</span> ' : ''}${esc(rally.serverAfter || '—')} → ${esc(rally.receiverAfter || '—')}</td></tr>`;
      }).join('');
      return `<div class="pattern-stats"><div class="pattern-stat"><strong>${esc(currentRunText)}</strong><span class="small muted">${esc(t('currentRun'))}</span></div><div class="pattern-stat"><strong>${stats.longest[0]}</strong><span class="small muted">${esc(t('longestRunA'))}</span></div><div class="pattern-stat"><strong>${stats.longest[1]}</strong><span class="small muted">${esc(t('longestRunB'))}</span></div><div class="pattern-stat"><strong>${stats.leadChanges}</strong><span class="small muted">${esc(t('leadChanges'))}</span></div></div><div class="rally-pattern">${chips}</div><div class="rally-table-wrap"><table class="rally-table"><thead><tr><th>${esc(t('rallyNo'))}</th><th>${esc(t('pointWonBy'))}</th><th>${esc(t('scoreAfter'))}</th><th>${esc(t('serverBefore'))} → ${esc(t('receiverBefore'))}</th><th>${esc(t('serverAfter'))} → ${esc(t('receiverAfter'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }

    async function saveCurrentMatch() {
      const score = state.score;
      const match = {
        matchId: score.matchId,
        profileId: score.profileId,
        sideA: score.sideA || t('sideA'),
        sideB: score.sideB || t('sideB'),
        discipline: score.discipline,
        matchType: score.matchType,
        bestOf: score.bestOf,
        targetPoints: score.targetPoints,
        winByTwo: score.winByTwo,
        pointCap: score.pointCap,
        players: score.players,
        games: score.completedGames.concat((score.phase === 'playing' && (score.points[0] || score.points[1])) ? [score.points.slice()] : []),
        rallyLog: score.rallyLog,
        winner: score.winner,
        startedAt: score.startedAt,
        completedAt: new Date().toISOString(),
        notes: score.completed ? t('matchComplete') : t('savedInProgress')
      };
      try {
        const saved = await server('saveMatch', match);
        const existing = state.data.matches.findIndex(item => item.matchId === saved.matchId);
        if (existing >= 0) state.data.matches[existing] = saved;
        else state.data.matches.unshift(saved);
        cacheBootstrap(state.data);
        showToast(t('scoreSaved'));
        renderScorekeeper();
      } catch (error) {
        state.offline = true;
        state.lastServerError = error.message || String(error);
        persistLocalSession();
        renderStatusBanner();
        showToast(error.message, true);
      }
    }

    function renderMatchHistory() {
      const matches = (state.data?.matches || []).slice(0, 12);
      if (!matches.length) return `<div class="empty">${esc(t('noMatches'))}</div>`;
      return `<div class="history">${matches.map(match => {
        let games = [];
        try { games = JSON.parse(match.gamesJson || '[]'); } catch (_) {}
        const scoreText = games.map(game => {
          const pair = Array.isArray(game) ? game : game?.score;
          return Array.isArray(pair) ? `${pair[0]}–${pair[1]}` : '';
        }).filter(Boolean).join(', ');
        const date = match.completedAt ? new Date(match.completedAt).toLocaleDateString(locale()) : '';
        const format = match.bestOf ? `${match.bestOf === 1 ? t('bestOf1') : match.bestOf === 3 ? t('bestOf3') : t('bestOf5')} · ${match.targetPoints || 21}` : t(match.discipline);
        return `<div class="history-row"><div><strong>${esc(match.sideA)} vs ${esc(match.sideB)}</strong><div class="small muted">${esc(format)} · ${esc(scoreText || '—')}</div></div><div style="text-align:right"><span class="pill">${esc(match.winner || t('savedInProgress'))}</span><div class="small muted">${esc(date)}</div></div></div>`;
      }).join('')}</div>`;
    }

    const TACTIC_EXAMPLES = [
      {
        id: 'frontBack', group: 'doubles', titleKey: 'exFrontBack', descKey: 'exFrontBackD', discipline: 'MD',
        tokens: [
          { type:'player', team:'A', label:'A1', x:200, y:470 }, { type:'player', team:'A', label:'A2', x:205, y:610 },
          { type:'player', team:'B', label:'B1', x:120, y:165 }, { type:'player', team:'B', label:'B2', x:280, y:165 },
          { type:'shuttle', team:'', label:'●', x:205, y:520 }
        ],
        lines: [
          { type:'arrow', x1:205, y1:610, x2:205, y2:525 }, { type:'arrow', x1:200, y1:470, x2:145, y2:445 }, { type:'arrow', x1:200, y1:470, x2:255, y2:445 }
        ]
      },
      {
        id: 'sideSide', group: 'doubles', titleKey: 'exSideSide', descKey: 'exSideSideD', discipline: 'MD',
        tokens: [
          { type:'player', team:'A', label:'A1', x:120, y:560 }, { type:'player', team:'A', label:'A2', x:280, y:560 },
          { type:'player', team:'B', label:'B1', x:200, y:110 }, { type:'player', team:'B', label:'B2', x:200, y:235 },
          { type:'shuttle', team:'', label:'●', x:115, y:505 }
        ],
        lines: [
          { type:'arrow', x1:120, y1:560, x2:120, y2:485 }, { type:'arrow', x1:280, y1:560, x2:280, y2:485 }, { type:'arrow', x1:120, y1:505, x2:200, y2:445 }
        ]
      },
      {
        id: 'attackRotate', group: 'doubles', titleKey: 'exAttackRotate', descKey: 'exAttackRotateD', discipline: 'MD',
        tokens: [
          { type:'player', team:'A', label:'A1', x:155, y:475 }, { type:'player', team:'A', label:'A2', x:245, y:615 },
          { type:'player', team:'B', label:'B1', x:120, y:160 }, { type:'player', team:'B', label:'B2', x:280, y:160 },
          { type:'shuttle', team:'', label:'●', x:245, y:540 }
        ],
        lines: [
          { type:'arrow', x1:245, y1:615, x2:225, y2:485 }, { type:'arrow', x1:155, y1:475, x2:270, y2:590 }, { type:'arrow', x1:245, y1:540, x2:125, y2:245 }
        ]
      },
      {
        id: 'serveThird', group: 'doubles', titleKey: 'exServeThird', descKey: 'exServeThirdD', discipline: 'MD',
        tokens: [
          { type:'player', team:'A', label:'A1', x:150, y:455 }, { type:'player', team:'A', label:'A2', x:260, y:575 },
          { type:'player', team:'B', label:'B1', x:250, y:245 }, { type:'player', team:'B', label:'B2', x:145, y:120 },
          { type:'shuttle', team:'', label:'●', x:168, y:420 }
        ],
        lines: [
          { type:'arrow', x1:168, y1:420, x2:245, y2:270 }, { type:'arrow', x1:150, y1:455, x2:205, y2:395 }, { type:'arrow', x1:260, y1:575, x2:235, y2:500 }
        ]
      },
      {
        id: 'fourCorners', group: 'singles', titleKey: 'exFourCorners', descKey: 'exFourCornersD', discipline: 'MS',
        tokens: [
          { type:'player', team:'A', label:'A', x:200, y:555 }, { type:'player', team:'B', label:'B', x:200, y:150 }, { type:'shuttle', team:'', label:'●', x:205, y:515 }
        ],
        lines: [
          { type:'arrow', x1:205, y1:515, x2:95, y2:75 }, { type:'arrow', x1:95, y1:75, x2:305, y2:245 }, { type:'arrow', x1:200, y1:150, x2:95, y2:75 }, { type:'arrow', x1:95, y1:75, x2:305, y2:245 }
        ]
      },
      {
        id: 'clearDrop', group: 'singles', titleKey: 'exClearDrop', descKey: 'exClearDropD', discipline: 'MS',
        tokens: [
          { type:'player', team:'A', label:'A', x:205, y:610 }, { type:'player', team:'B', label:'B', x:200, y:145 }, { type:'shuttle', team:'', label:'●', x:205, y:550 }
        ],
        lines: [
          { type:'arrow', x1:205, y1:550, x2:305, y2:70 }, { type:'arrow', x1:205, y1:550, x2:115, y2:260 }
        ]
      },
      {
        id: 'smashNet', group: 'singles', titleKey: 'exSmashNet', descKey: 'exSmashNetD', discipline: 'MS',
        tokens: [
          { type:'player', team:'A', label:'A', x:150, y:610 }, { type:'player', team:'B', label:'B', x:145, y:150 }, { type:'shuttle', team:'', label:'●', x:150, y:535 }
        ],
        lines: [
          { type:'arrow', x1:150, y1:535, x2:145, y2:225 }, { type:'arrow', x1:150, y1:610, x2:150, y2:455 }, { type:'arrow', x1:145, y1:225, x2:150, y2:390 }
        ]
      },
      {
        id: 'neutralClear', group: 'singles', titleKey: 'exNeutralClear', descKey: 'exNeutralClearD', discipline: 'MS',
        tokens: [
          { type:'player', team:'A', label:'A', x:95, y:465 }, { type:'player', team:'B', label:'B', x:210, y:165 }, { type:'shuttle', team:'', label:'●', x:95, y:420 }
        ],
        lines: [
          { type:'arrow', x1:95, y1:420, x2:300, y2:65 }, { type:'arrow', x1:95, y1:465, x2:200, y2:555 }
        ]
      }
    ];

    function defaultTactic() {
      const profile = activeProfile();
      const discipline = profile?.discipline || 'MD';
      const doubles = matchTypeForDiscipline(discipline) === 'doubles';
      return {
        tacticId: '',
        profileId: profile?.profileId || '',
        title: '',
        discipline,
        exampleNotes: '',
        tokens: doubles ? [
          { id: uid(), type: 'player', team: 'A', label: 'A1', x: 150, y: 520 },
          { id: uid(), type: 'player', team: 'A', label: 'A2', x: 250, y: 570 },
          { id: uid(), type: 'player', team: 'B', label: 'B1', x: 150, y: 180 },
          { id: uid(), type: 'player', team: 'B', label: 'B2', x: 250, y: 130 },
          { id: uid(), type: 'shuttle', team: '', label: '●', x: 205, y: 330 }
        ] : [
          { id: uid(), type: 'player', team: 'A', label: 'A', x: 200, y: 555 },
          { id: uid(), type: 'player', team: 'B', label: 'B', x: 200, y: 145 },
          { id: uid(), type: 'shuttle', team: '', label: '●', x: 205, y: 330 }
        ],
        lines: []
      };
    }

    function normaliseTactic(value) {
      const base = defaultTactic();
      const source = value && typeof value === 'object' ? value : {};
      return Object.assign(base, source, {
        tokens: Array.isArray(source.tokens) ? source.tokens : base.tokens,
        lines: Array.isArray(source.lines) ? source.lines : [],
        exampleNotes: source.exampleNotes || ''
      });
    }

    function resetTactic(confirmFirst = true) {
      if (confirmFirst && !confirm(t('clearBoard') + '?')) return;
      state.tactic = defaultTactic();
      state.tacticUndo = [];
      persistLocalSession();
      renderTactics();
    }

    function uid() {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
      return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    }

    function renderTacticExamples() {
      const group = (key, titleKey) => `<div><h4 style="margin:4px 0 8px">${esc(t(titleKey))}</h4><div class="example-groups">${TACTIC_EXAMPLES.filter(example => example.group === key).map(example => `<div class="example-card"><strong>${esc(t(example.titleKey))}</strong><p>${esc(t(example.descKey))}</p><button class="btn secondary" data-tactic-example="${esc(example.id)}">${esc(t('loadExample'))}</button></div>`).join('')}</div></div>`;
      return `${group('doubles', 'doublesRotations')}${group('singles', 'singlesSelections')}`;
    }

    function loadTacticExample(exampleId) {
      const example = TACTIC_EXAMPLES.find(item => item.id === exampleId);
      if (!example) return;
      pushTacticUndo();
      state.tactic.tacticId = '';
      state.tactic.title = t(example.titleKey);
      state.tactic.discipline = example.discipline;
      state.tactic.exampleNotes = t(example.descKey);
      state.tactic.tokens = example.tokens.map(token => Object.assign({ id: uid() }, token));
      state.tactic.lines = example.lines.map(line => Object.assign({ id: uid() }, line));
      state.tacticTool = 'select';
      persistLocalSession();
      showToast(t('exampleLoaded'));
      renderTactics();
    }

    function renderTactics() {
      const root = el('view-tactics');
      if (!state.tactic) state.tactic = defaultTactic();
      state.tactic = normaliseTactic(state.tactic);
      root.innerHTML = `
        <div class="page-title"><div><h1>${esc(t('tacticsTitle'))}</h1><p>${esc(t('tacticsSub'))}</p></div></div>
        <div class="tactics-layout">
          <div><div class="court-wrap"><svg id="tacticsSvg" viewBox="0 0 400 700" role="img" aria-label="Badminton tactics board"></svg></div>${state.tactic.exampleNotes ? `<div class="example-note">${esc(state.tactic.exampleNotes)}</div>` : ''}</div>
          <div class="grid">
            <div class="card"><h3>${esc(t('selectMove'))}</h3><div class="tool-grid">${toolButton('select','↔',t('selectMove'))}${toolButton('arrow','➜',t('arrow'))}${toolButton('line','／',t('line'))}${toolButton('delete','⌫',t('deleteTool'))}</div><div class="tool-grid" style="margin-top:8px"><button class="tool-btn" data-add-token="A">＋ A</button><button class="tool-btn" data-add-token="B">＋ B</button><button class="tool-btn" data-add-token="shuttle">＋ 🏸</button><button class="tool-btn" id="undoTactic" ${state.tacticUndo.length ? '' : 'disabled'}>${esc(t('undo'))}</button></div><button class="btn danger" id="clearTactic" style="width:100%;margin-top:8px">${esc(t('clearBoard'))}</button></div>
            <div class="card"><div class="field"><label>${esc(t('tacticTitle'))}</label><input id="tacticTitleInput" type="text" value="${esc(state.tactic.title)}" placeholder="${esc(t('tacticTitle'))}"></div><div class="field" style="margin-top:9px"><label>${esc(t('discipline'))}</label><select id="tacticDiscipline">${disciplineOptions(state.tactic.discipline)}</select></div><button class="btn" id="saveTacticBtn" style="width:100%;margin-top:10px">${esc(t('saveDiagram'))}</button></div>
            <div class="card"><h3>${esc(t('tacticExamples'))}</h3>${renderTacticExamples()}</div>
            <div class="card"><h3>${esc(t('savedDiagrams'))}</h3><div id="savedTacticsList">${renderSavedTactics()}</div></div>
          </div>
        </div>`;
      root.querySelectorAll('[data-tool]').forEach(btn => btn.addEventListener('click', () => { state.tacticTool = btn.dataset.tool; renderTactics(); }));
      root.querySelectorAll('[data-add-token]').forEach(btn => btn.addEventListener('click', () => addTacticToken(btn.dataset.addToken)));
      root.querySelectorAll('[data-tactic-example]').forEach(btn => btn.addEventListener('click', () => loadTacticExample(btn.dataset.tacticExample)));
      el('undoTactic').addEventListener('click', undoTactic);
      el('clearTactic').addEventListener('click', () => resetTactic(true));
      el('tacticTitleInput').addEventListener('input', event => { state.tactic.title = event.target.value; persistLocalSession(); });
      el('tacticDiscipline').addEventListener('change', event => { state.tactic.discipline = event.target.value; persistLocalSession(); });
      el('saveTacticBtn').addEventListener('click', saveCurrentTactic);
      root.querySelectorAll('[data-load-tactic]').forEach(btn => btn.addEventListener('click', () => loadTactic(btn.dataset.loadTactic)));
      root.querySelectorAll('[data-delete-tactic]').forEach(btn => btn.addEventListener('click', () => deleteSavedTactic(btn.dataset.deleteTactic)));
      setupTacticsSvg();
      renderTacticsBoard();
    }

    function toolButton(key, icon, label) { return `<button class="tool-btn ${state.tacticTool === key ? 'active' : ''}" data-tool="${key}">${icon} ${esc(label)}</button>`; }

    function pushTacticUndo() {
      state.tacticUndo.push(JSON.stringify({ tokens: state.tactic.tokens, lines: state.tactic.lines, exampleNotes: state.tactic.exampleNotes }));
      if (state.tacticUndo.length > 30) state.tacticUndo.shift();
    }

    function undoTactic() {
      const previous = state.tacticUndo.pop();
      if (!previous) return;
      const parsed = JSON.parse(previous);
      state.tactic.tokens = parsed.tokens;
      state.tactic.lines = parsed.lines;
      state.tactic.exampleNotes = parsed.exampleNotes || '';
      persistLocalSession();
      renderTactics();
    }

    function addTacticToken(kind) {
      pushTacticUndo();
      if (kind === 'shuttle') {
        state.tactic.tokens.push({ id: uid(), type: 'shuttle', team: '', label: '●', x: 200, y: 350 });
      } else {
        const count = state.tactic.tokens.filter(token => token.type === 'player' && token.team === kind).length + 1;
        state.tactic.tokens.push({ id: uid(), type: 'player', team: kind, label: `${kind}${count}`, x: kind === 'A' ? 130 + count * 35 : 130 + count * 35, y: kind === 'A' ? 550 : 150 });
      }
      persistLocalSession();
      renderTactics();
    }

    function setupTacticsSvg() {
      const svg = el('tacticsSvg');
      if (!svg) return;
      svg.addEventListener('pointerdown', tacticsPointerDown);
      svg.addEventListener('pointermove', tacticsPointerMove);
      svg.addEventListener('pointerup', tacticsPointerUp);
      svg.addEventListener('pointercancel', tacticsPointerUp);
    }

    function svgPoint(event) {
      const svg = el('tacticsSvg');
      const point = svg.createSVGPoint();
      point.x = event.clientX; point.y = event.clientY;
      return point.matrixTransform(svg.getScreenCTM().inverse());
    }

    function tacticsPointerDown(event) {
      const svg = el('tacticsSvg');
      const point = svgPoint(event);
      const tokenNode = event.target.closest ? event.target.closest('[data-token-id]') : null;
      const lineNode = event.target.closest ? event.target.closest('[data-line-id]') : null;
      if (state.tacticTool === 'delete') {
        if (tokenNode || lineNode) {
          pushTacticUndo();
          if (tokenNode) state.tactic.tokens = state.tactic.tokens.filter(token => token.id !== tokenNode.dataset.tokenId);
          if (lineNode) state.tactic.lines = state.tactic.lines.filter(line => line.id !== lineNode.dataset.lineId);
          persistLocalSession();
          renderTactics();
        }
        return;
      }
      if (state.tacticTool === 'select' && tokenNode) {
        pushTacticUndo();
        state.pointerAction = { type: 'drag', tokenId: tokenNode.dataset.tokenId };
        svg.setPointerCapture(event.pointerId);
        event.preventDefault();
        return;
      }
      if ((state.tacticTool === 'arrow' || state.tacticTool === 'line') && !tokenNode) {
        pushTacticUndo();
        state.pointerAction = { type: 'draw', mode: state.tacticTool, x1: point.x, y1: point.y, x2: point.x, y2: point.y };
        svg.setPointerCapture(event.pointerId);
        event.preventDefault();
      }
    }

    function tacticsPointerMove(event) {
      if (!state.pointerAction) return;
      const point = svgPoint(event);
      if (state.pointerAction.type === 'drag') {
        const token = state.tactic.tokens.find(item => item.id === state.pointerAction.tokenId);
        if (token) { token.x = clamp(point.x, 28, 372); token.y = clamp(point.y, 16, 684); }
      } else {
        state.pointerAction.x2 = clamp(point.x, 15, 385); state.pointerAction.y2 = clamp(point.y, 10, 690);
      }
      renderTacticsBoard();
      event.preventDefault();
    }

    function tacticsPointerUp(event) {
      if (!state.pointerAction) return;
      if (state.pointerAction.type === 'draw') {
        const d = state.pointerAction;
        if (Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 12) state.tactic.lines.push({ id: uid(), type: d.mode, x1:d.x1, y1:d.y1, x2:d.x2, y2:d.y2 });
        else state.tacticUndo.pop();
      }
      state.pointerAction = null;
      try { el('tacticsSvg').releasePointerCapture(event.pointerId); } catch (_) {}
      persistLocalSession();
      renderTactics();
    }

    function clamp(value,min,max) { return Math.max(min, Math.min(max, value)); }

    function renderTacticsBoard() {
      const svg = el('tacticsSvg');
      if (!svg || !state.tactic) return;
      const court = `<defs><marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#ffe082"></polygon></marker><filter id="tokenShadow"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".28"/></filter></defs>
        <rect x="40" y="20" width="320" height="660" fill="#187b53" stroke="#fff" stroke-width="4"/>
        <line x1="70" y1="20" x2="70" y2="680" stroke="#fff" stroke-width="2"/><line x1="330" y1="20" x2="330" y2="680" stroke="#fff" stroke-width="2"/>
        <line x1="40" y1="80" x2="360" y2="80" stroke="#fff" stroke-width="2"/><line x1="40" y1="620" x2="360" y2="620" stroke="#fff" stroke-width="2"/>
        <line x1="40" y1="250" x2="360" y2="250" stroke="#fff" stroke-width="2"/><line x1="40" y1="450" x2="360" y2="450" stroke="#fff" stroke-width="2"/>
        <line x1="200" y1="20" x2="200" y2="250" stroke="#fff" stroke-width="2"/><line x1="200" y1="450" x2="200" y2="680" stroke="#fff" stroke-width="2"/>
        <rect x="35" y="344" width="330" height="12" fill="#f4f4f4" opacity=".95"/><line x1="35" y1="350" x2="365" y2="350" stroke="#333" stroke-width="2"/>
        <text x="200" y="42" text-anchor="middle" fill="rgba(255,255,255,.55)" font-size="14">TEAM B</text><text x="200" y="670" text-anchor="middle" fill="rgba(255,255,255,.55)" font-size="14">TEAM A</text>`;
      const lines = state.tactic.lines.map(line => `<line data-line-id="${esc(line.id)}" x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="#ffe082" stroke-width="5" stroke-linecap="round" ${line.type === 'arrow' ? 'marker-end="url(#arrowhead)"' : ''}/>`).join('');
      const temp = state.pointerAction?.type === 'draw' ? `<line x1="${state.pointerAction.x1}" y1="${state.pointerAction.y1}" x2="${state.pointerAction.x2}" y2="${state.pointerAction.y2}" stroke="#ffe082" stroke-width="5" stroke-dasharray="8 7" ${state.pointerAction.mode === 'arrow' ? 'marker-end="url(#arrowhead)"' : ''}/>` : '';
      const tokens = state.tactic.tokens.map(token => {
        if (token.type === 'shuttle') return `<g data-token-id="${esc(token.id)}" transform="translate(${token.x} ${token.y})" filter="url(#tokenShadow)"><circle r="18" fill="#fff"/><text x="0" y="7" text-anchor="middle" font-size="22">🏸</text></g>`;
        const fill = token.team === 'A' ? '#1565c0' : '#d32f2f';
        return `<g data-token-id="${esc(token.id)}" transform="translate(${token.x} ${token.y})" filter="url(#tokenShadow)"><circle r="22" fill="${fill}" stroke="#fff" stroke-width="3"/><text x="0" y="6" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">${esc(token.label)}</text></g>`;
      }).join('');
      svg.innerHTML = court + lines + temp + tokens;
    }

    async function saveCurrentTactic() {
      if (!state.tactic.tacticId) {
        state.tactic.tacticId = uid();
        persistLocalSession();
      }
      const payload = {
        tacticId: state.tactic.tacticId,
        profileId: state.tactic.profileId,
        title: state.tactic.title || t('tacticTitle'),
        discipline: state.tactic.discipline,
        diagram: { tokens: state.tactic.tokens, lines: state.tactic.lines, exampleNotes: state.tactic.exampleNotes || '' }
      };
      try {
        const saved = await server('saveTactic', payload);
        const index = state.data.tactics.findIndex(item => item.tacticId === saved.tacticId);
        if (index >= 0) state.data.tactics[index] = saved; else state.data.tactics.unshift(saved);
        state.tactic.tacticId = saved.tacticId;
        cacheBootstrap(state.data);
        persistLocalSession();
        showToast(t('diagramSaved'));
        renderTactics();
      } catch (error) {
        state.offline = true;
        state.lastServerError = error.message || String(error);
        persistLocalSession();
        renderStatusBanner();
        showToast(error.message, true);
      }
    }

    function renderSavedTactics() {
      const tactics = (state.data?.tactics || []).filter(item => !state.activeProfileId || !item.profileId || item.profileId === state.activeProfileId).slice(0,15);
      if (!tactics.length) return `<div class="empty">${esc(t('noDiagrams'))}</div>`;
      return tactics.map(item => `<div class="saved-tactic"><div style="min-width:0"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.title)}</strong><span class="small muted">${esc(t(item.discipline))}</span></div><div class="btn-row"><button class="btn secondary" data-load-tactic="${esc(item.tacticId)}">${esc(t('load'))}</button><button class="btn danger" data-delete-tactic="${esc(item.tacticId)}">×</button></div></div>`).join('');
    }

    function loadTactic(id) {
      const item = state.data.tactics.find(tactic => tactic.tacticId === id);
      if (!item) return;
      let diagram = {};
      try { diagram = JSON.parse(item.diagramJson || '{}'); } catch (_) {}
      state.tactic = normaliseTactic({ tacticId:item.tacticId, profileId:item.profileId || state.activeProfileId, title:item.title, discipline:item.discipline, tokens:Array.isArray(diagram.tokens)?diagram.tokens:[], lines:Array.isArray(diagram.lines)?diagram.lines:[], exampleNotes:diagram.exampleNotes || '' });
      state.tacticUndo = [];
      persistLocalSession();
      renderTactics();
    }

    async function deleteSavedTactic(id) {
      if (!confirm(t('confirmDeleteDiagram'))) return;
      try {
        await server('deleteTactic', id);
        state.data.tactics = state.data.tactics.filter(item => item.tacticId !== id);
        cacheBootstrap(state.data);
        if (state.tactic.tacticId === id) resetTactic(false); else renderTactics();
        showToast(t('deletedOk'));
      } catch (error) {
        state.offline = true;
        state.lastServerError = error.message || String(error);
        renderStatusBanner();
        showToast(error.message, true);
      }
    }

    function renderProfiles() {
      const root = el('view-profiles');
      const profiles = state.data?.profiles || [];
      const editing = profiles.find(profile => profile.profileId === state.profileEditingId) || null;
      const draft = editing || { profileId:'', profileType:'self', name:'', email:'', discipline:'MS', preferredLanguage:state.lang, notes:'' };
      root.innerHTML = `
        <div class="page-title"><div><h1>${esc(t('profilesTitle'))}</h1><p>${esc(t('profilesSub'))}</p></div><button class="btn secondary" id="newProfileBtn">＋ ${esc(t('newProfile'))}</button></div>
        <div class="grid two">
          <div class="card"><h2>${esc(t('profilesTitle'))}</h2>${profiles.length ? `<div class="profile-list">${profiles.map(profile => renderProfileItem(profile)).join('')}</div>` : `<div class="empty">${esc(t('createFirst'))}</div>`}<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><h3>${esc(t('privateStorage'))}</h3><span class="pill ok">${esc(t('localModeStatus'))}</span><p class="small muted">${esc(t('localStorageNote'))}</p><p class="small muted"><strong>${esc(t('storageUsage'))}:</strong> ${esc(storageUsageText())}</p><p class="small muted">${esc(t('backupIncludesSession'))}</p><div class="btn-row"><button class="btn secondary" type="button" id="exportBackupBtn">${esc(t('exportBackup'))}</button><button class="btn secondary" type="button" id="importBackupBtn">${esc(t('importBackup'))}</button><button class="btn danger" type="button" id="resetLocalDataBtn">${esc(t('resetLocalData'))}</button><input id="importBackupFile" type="file" accept="application/json,.json" hidden aria-label="${esc(t('chooseBackupFile'))}"></div></div></div>
          <div class="card"><h2>${esc(editing ? t('editProfile') : t('createProfile'))}</h2><form id="profileForm"><input type="hidden" id="profileId" value="${esc(draft.profileId)}"><div class="form-grid">
            <div class="field"><label>${esc(t('profileType'))}</label><select id="profileType"><option value="self" ${draft.profileType==='self'?'selected':''}>${esc(t('selfProfile'))}</option><option value="student" ${draft.profileType==='student'?'selected':''}>${esc(t('studentProfile'))}</option></select></div>
            <div class="field"><label>${esc(t('name'))}</label><input type="text" id="profileName" value="${esc(draft.name)}" required></div>
            <div class="field"><label>${esc(t('emailOptional'))}</label><input type="email" id="profileEmail" value="${esc(draft.email)}"></div>
            <div class="field"><label>${esc(t('profileDiscipline'))}</label><select id="profileDiscipline">${disciplineOptions(draft.discipline)}</select></div>
            <div class="field"><label>${esc(t('profileLanguage'))}</label><select id="profileLanguage"><option value="en" ${draft.preferredLanguage==='en'?'selected':''}>English</option><option value="yue" ${draft.preferredLanguage==='yue'?'selected':''}>廣東話</option><option value="zh" ${draft.preferredLanguage==='zh'?'selected':''}>简体中文</option></select></div>
            <div class="field full"><label>${esc(t('profileNotes'))}</label><textarea id="profileNotes">${esc(draft.notes)}</textarea></div>
          </div><div class="btn-row" style="margin-top:12px"><button class="btn" type="submit">${esc(t('saveProfile'))}</button>${editing ? `<button class="btn danger" type="button" id="deleteProfileBtn">${esc(t('deleteProfile'))}</button>` : ''}</div></form></div>
        </div>`;
      el('newProfileBtn').addEventListener('click', () => { state.profileEditingId = ''; renderProfiles(); });
      root.querySelectorAll('[data-select-profile]').forEach(btn => btn.addEventListener('click', () => selectProfile(btn.dataset.selectProfile)));
      root.querySelectorAll('[data-edit-profile]').forEach(btn => btn.addEventListener('click', () => { state.profileEditingId = btn.dataset.editProfile; renderProfiles(); }));
      el('profileForm').addEventListener('submit', saveProfileForm);
      el('exportBackupBtn').addEventListener('click', exportBackup);
      el('importBackupBtn').addEventListener('click', () => el('importBackupFile').click());
      el('importBackupFile').addEventListener('change', importBackupFile);
      el('resetLocalDataBtn').addEventListener('click', resetLocalData);
      if (editing) el('deleteProfileBtn').addEventListener('click', () => deleteProfileById(editing.profileId));
    }

    function renderProfileItem(profile) {
      return `<div class="profile-item ${profile.profileId === state.activeProfileId ? 'active' : ''}"><div class="profile-avatar">${esc((profile.name || '?').slice(0,1).toUpperCase())}</div><div class="profile-main"><strong>${esc(profile.name)}</strong><span class="small muted">${esc(t(profile.profileType))} · ${esc(t(profile.discipline))}</span></div><div class="btn-row"><button class="btn secondary" data-select-profile="${esc(profile.profileId)}">${esc(t('selectProfile'))}</button><button class="btn ghost" data-edit-profile="${esc(profile.profileId)}">✎</button></div></div>`;
    }

    async function saveProfileForm(event) {
      event.preventDefault();
      const profile = {
        profileId: el('profileId').value || uid(), profileType: el('profileType').value, name: el('profileName').value.trim(), email: el('profileEmail').value.trim(),
        discipline: el('profileDiscipline').value, preferredLanguage: el('profileLanguage').value, notes: el('profileNotes').value.trim()
      };
      el('profileId').value = profile.profileId;
      state.profileEditingId = profile.profileId;
      persistLocalSession();
      if (!profile.name) { showToast(t('requiredName'), true); return; }
      try {
        const saved = await server('saveProfile', profile);
        const index = state.data.profiles.findIndex(item => item.profileId === saved.profileId);
        if (index >= 0) state.data.profiles[index] = saved; else state.data.profiles.push(saved);
        state.profileEditingId = saved.profileId;
        selectProfile(saved.profileId);
        if (saved.preferredLanguage && saved.preferredLanguage !== state.lang) {
          state.lang = saved.preferredLanguage; safeStorageSet(LOCAL_KEYS.language, state.lang);
        }
        cacheBootstrap(state.data);
        persistLocalSession();
        showToast(t('savedOk'));
        renderAll();
      } catch (error) {
        state.offline = true;
        state.lastServerError = error.message || String(error);
        renderStatusBanner();
        showToast(error.message, true);
      }
    }

    async function deleteProfileById(id) {
      if (!confirm(t('confirmDeleteProfile'))) return;
      try {
        await server('deleteProfile', id);
        state.data.profiles = state.data.profiles.filter(item => item.profileId !== id);
        state.data.ratings = state.data.ratings.filter(item => item.profileId !== id);
        state.data.matches = state.data.matches.filter(item => item.profileId !== id);
        state.data.tactics = state.data.tactics.filter(item => item.profileId !== id);
        state.profileEditingId = '';
        cacheBootstrap(state.data);
        if (state.activeProfileId === id) selectProfile(state.data.profiles[0]?.profileId || ''); else renderAll();
        showToast(t('deletedOk'));
      } catch (error) {
        state.offline = true;
        state.lastServerError = error.message || String(error);
        renderStatusBanner();
        showToast(error.message, true);
      }
    }

    function sessionSnapshot() {
      return {
        savedAt: Date.now(),
        activeProfileId: state.activeProfileId,
        lang: state.lang,
        score: state.score,
        tactic: state.tactic,
        currentRatings: state.currentRatings,
        ratingsDirty: state.ratingsDirty
      };
    }

    function storageUsageText() {
      try {
        const database = JSON.stringify(databaseFromState());
        const bytes = new Blob([database]).size;
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      } catch (_) {
        return '—';
      }
    }

    async function exportBackup() {
      try {
        if (state.ratingsDirty) await saveAllRatings();
        persistLocalSession();
        const payload = {
          format: 'badminton-progress-tracker-backup',
          schemaVersion: 4,
          appVersion: state.data?.app?.version || '3.0.0',
          exportedAt: new Date().toISOString(),
          database: databaseFromState(),
          session: sessionSnapshot()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const stamp = new Date().toISOString().slice(0, 10);
        link.href = url;
        link.download = `badminton-progress-tracker-backup-${stamp}.json`;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(t('exportReady'));
      } catch (error) {
        console.error(error);
        showToast(error.message || String(error), true);
      }
    }

    function validateImportedBackup(parsed) {
      if (!parsed || typeof parsed !== 'object') throw new Error(t('importInvalid'));
      const database = parsed.database || parsed.data || parsed;
      if (!database || !['profiles','ratings','matches','tactics'].every(key => Array.isArray(database[key] || []))) throw new Error(t('importInvalid'));
      return { database: normaliseLocalDatabase(database), session: parsed.session && typeof parsed.session === 'object' ? parsed.session : null };
    }

    async function importBackupFile(event) {
      const input = event.target;
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const imported = validateImportedBackup(JSON.parse(text));
        if (!confirm(t('importConfirm'))) return;
        await server('replaceDatabase', imported.database, imported.session);
        if (imported.session) safeStorageSet(cloudSessionKey(), JSON.stringify(imported.session));
        else safeStorageRemove(cloudSessionKey());
        state.activeProfileId = imported.session?.activeProfileId || imported.database.profiles[0]?.profileId || '';
        if (state.activeProfileId) safeStorageSet(LOCAL_KEYS.activeProfile, state.activeProfileId); else safeStorageRemove(LOCAL_KEYS.activeProfile);
        state.data = normaliseBootstrap(await serverRead('getBootstrapData', STATIC_BOOTSTRAP.skills));
        loadRatingsForActiveProfile();
        resetScore(false);
        resetTactic(false);
        restoreLocalSession();
        renderAll();
        setView('profiles');
        showToast(t('importComplete'));
      } catch (error) {
        console.error(error);
        showToast(error.message || t('importInvalid'), true);
      }
    }

    async function resetLocalData() {
      if (!confirm(t('resetLocalConfirm'))) return;
      try {
        await server('resetCloudData');
        safeStorageRemove(cloudSessionKey());
        safeStorageRemove(cloudCacheKey());
        const database = emptyLocalDatabase();
        state.data = normaliseBootstrap(buildBootstrapFromDatabase(database));
        state.activeProfileId = '';
        state.profileEditingId = '';
        state.currentRatings = {};
        state.ratingsDirty = false;
        resetScore(false);
        resetTactic(false);
        renderAll();
        setView('profiles');
        showToast(t('resetComplete'));
      } catch (error) {
        console.error(error);
        showToast(error.message || String(error), true);
      }
    }

    function disciplineOptions(selected) {
      return DISCIPLINES.map(code => `<option value="${code}" ${code === selected ? 'selected' : ''}>${esc(t(code))}</option>`).join('');
    }

    let toastTimer;
    function showToast(message, isError = false) {
      const toast = el('toast');
      toast.textContent = message;
      toast.classList.toggle('error', isError);
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    }

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Service worker registration failed', error);
    });
  });
}
