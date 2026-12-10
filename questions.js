// 极简直觉校准题库：训练模式 12 题（4类情境各3题，4题“对” + 8题“不对”）+ 无提示测验模式 8 题

window.QUIZ_DATA = {
  train: [
    // T1: 分布陷阱 (不对)
    {
      id: 'T1',
      type: 'distribution',
      title: '两个平均 75 分的班级',
      story: '期中数学测验，甲班和乙班各 20 人，平均分都是 75 分（60 分及格）。',
      claim: '“两个班这次整体水平相当，下周先按同一份教案一起往下讲吧。”',
      answer: 'revise',
      hitMsg: '不对，乙班有 10 人不及格！',
      okMsg: '对的，乙班有 10 人不及格。',
      viz: {
        kind: 'distribution',
        unit: '分',
        groups: [
          { name: '甲班 (20人)', avg: 75, ok: 20, fail: 0, stacks: [{ val: 65, count: 5, fail: false }, { val: 75, count: 10, fail: false }, { val: 85, count: 5, fail: false }] },
          { name: '乙班 (20人)', avg: 75, ok: 10, fail: 10, stacks: [{ val: 50, count: 10, fail: true }, { val: 100, count: 10, fail: false }] }
        ]
      }
    },
    // T2: 漏统计陷阱 (不对)
    {
      id: 'T2',
      type: 'coverage',
      title: '在线作业 90 分',
      story: '全班 30 人交线上作业，已批改的 20 份平均 90 分，另外 10 份因格式问题暂未导出。',
      claim: '“已经批了三分之二、均分有 90 分，看来大家这节课学得挺扎实的。”',
      answer: 'insufficient',
      hitMsg: '不对，还有 10 人没算进去！',
      okMsg: '对的，缺了 10 个人不能乱夸。',
      viz: {
        kind: 'coverage',
        unit: '分',
        groups: [
          { name: '已批改的 20 人', knownOk: 18, knownFail: 2, unknown: 0, scoreLabel: '90分', note: '表面看起来很高', isWarn: false },
          { name: '算上没交的 10 人', knownOk: 20, knownFail: 0, unknown: 10, scoreLabel: '跌到 60分！', note: '如果这10人都考0分', isWarn: true }
        ]
      }
    },
    // T3: 生源比例陷阱 (不对)
    {
      id: 'T3',
      type: 'subgroup',
      title: '编程社团总分对比',
      story: '甲、乙两个编程社团各 20 人参加同一场 10 分制测试，甲总均分 6.0，乙总均分 7.0。',
      claim: '“乙社团这次总分高出一截，整体和各层次表现都比甲社团更占优势。”',
      answer: 'revise',
      hitMsg: '不对，拆开来看两组都是甲高！',
      okMsg: '对的，拆开两组都是甲更高。',
      viz: {
        kind: 'subgroup',
        unit: '分',
        groups: [
          { name: '甲社团 (总均分 6.0)', avg: 6.0, subgroups: [{ label: '零基础', count: 15, avg: 5.0 }, { label: '有基础', count: 5, avg: 9.0 }] },
          { name: '乙社团 (总均分 7.0)', avg: 7.0, subgroups: [{ label: '零基础', count: 5, avg: 4.0 }, { label: '有基础', count: 15, avg: 8.0 }] }
        ]
      }
    },
    // T4: 无坑对照 (对)
    {
      id: 'T4',
      type: 'valid',
      title: '古诗背诵抽查',
      story: '甲、乙两班各 20 人全部参加背诵抽查，两班普通生和尖子生各占 10 人。甲班均背 6 首，乙班 8 首。',
      claim: '“这次抽查乙班平均多背 2 首，且普通生和尖子生两组里都是乙班更高。”',
      answer: 'maintain',
      hitMsg: '这次其实是对的，两组都是乙高！',
      okMsg: '对的，这次数据没毛病。',
      viz: {
        kind: 'valid',
        unit: '首',
        groups: [
          { name: '甲班 (均背 6 首)', avg: 6, subgroups: [{ label: '普通生', count: 10, avg: 5 }, { label: '尖子生', count: 10, avg: 7 }] },
          { name: '乙班 (均背 8 首)', avg: 8, subgroups: [{ label: '普通生', count: 10, avg: 7 }, { label: '尖子生', count: 10, avg: 9 }] }
        ]
      }
    },
    // T5: 漏统计陷阱 (不对)
    {
      id: 'T5',
      type: 'coverage',
      title: '课前视频观看率',
      story: '甲、乙两班各 30 人。乙班全员查清，24 人看完（80%）。甲班只查清了用 App 看的 20 人（18 人看完，90%），另有 10 人用网页看未记录。',
      claim: '“按全班来算，甲班的完整观看率比乙班高。”',
      answer: 'insufficient',
      hitMsg: '不对，甲班 10 个未知的人可能垫底！',
      okMsg: '对的，缺了 10 人没法比。',
      viz: {
        kind: 'coverage',
        unit: '%',
        groups: [
          { name: '乙班 (全员查清 30人)', knownOk: 24, knownFail: 6, unknown: 0, scoreLabel: '实际 80%', note: '24人看完 · 6人没看', isWarn: false },
          { name: '甲班 (10人状态未知)', knownOk: 18, knownFail: 2, unknown: 10, scoreLabel: '跌到 60%！', note: '若10个未知全没看，直接垫底', isWarn: true }
        ]
      }
    },
    // T6: 分布陷阱 (不对)
    {
      id: 'T6',
      type: 'distribution',
      title: '打字练习用时',
      story: '一班、二班各 20 人完成打字任务，全员交卷，平均用时都是 20 分钟（超过 30 分钟需留堂辅导）。',
      claim: '“两班平均用时一样，需要留堂辅导的人数也差不多。”',
      answer: 'revise',
      hitMsg: '不对，二班有 10 人超时！',
      okMsg: '对的，二班有 10 人超时。',
      viz: {
        kind: 'distribution',
        unit: '分钟',
        groups: [
          { name: '一班 (20人)', avg: 20, ok: 20, fail: 0, stacks: [{ val: 12, count: 5, fail: false }, { val: 20, count: 10, fail: false }, { val: 28, count: 5, fail: false }] },
          { name: '二班 (20人)', avg: 20, ok: 10, fail: 10, stacks: [{ val: 5, count: 10, fail: false }, { val: 35, count: 10, fail: true }] }
        ]
      }
    },
    // T7: 生源比例陷阱 (不对)
    {
      id: 'T7',
      type: 'subgroup',
      title: '两期课件考核',
      story: '两期新教师课件考核各 20 人（全员参加）。第一期总及格率 75%，第二期总及格率 85%。',
      claim: '“第二期总及格率高了 10%，说明零基础和有经验的老师都更强了。”',
      answer: 'revise',
      hitMsg: '不对，两类人及格率一分没涨！',
      okMsg: '对的，只是招来的老手变多了。',
      viz: {
        kind: 'subgroup',
        unit: '%',
        groups: [
          { name: '第一期 (总及格 75%)', avg: 75, subgroups: [{ label: '零基础', count: 10, avg: 50 }, { label: '有经验', count: 10, avg: 100 }] },
          { name: '第二期 (总及格 85%)', avg: 85, subgroups: [{ label: '零基础', count: 6, avg: 50 }, { label: '有经验', count: 14, avg: 100 }] }
        ]
      }
    },
    // T8: 无坑对照 (对)
    {
      id: 'T8',
      type: 'valid',
      title: '词汇小测比较',
      story: '甲、乙两班各 20 人参加词汇小测（全员交卷）。两班基础较弱和较好的各 10 人。甲班均分 70，乙班 78。',
      claim: '“本次测验乙班平均高 8 分，两个基础组里也都是乙班更高。”',
      answer: 'maintain',
      hitMsg: '这次其实是对的，结论没毛病！',
      okMsg: '对的，这次数据齐全且一致。',
      viz: {
        kind: 'valid',
        unit: '分',
        groups: [
          { name: '甲班 (均分 70)', avg: 70, subgroups: [{ label: '基础较弱', count: 10, avg: 62 }, { label: '基础较好', count: 10, avg: 78 }] },
          { name: '乙班 (均分 78)', avg: 78, subgroups: [{ label: '基础较弱', count: 10, avg: 70 }, { label: '基础较好', count: 10, avg: 86 }] }
        ]
      }
    },
    // T9: 分布陷阱 (不对)
    {
      id: 'T9',
      type: 'distribution',
      title: '英语听说打卡次数',
      story: '春风班和秋雨班各 20 人参加一周口语打卡（全员记录），平均每人都是 10 次（少于 6 次算未达标，需提醒）。',
      claim: '“两班平均打卡次数相同，需要发消息提醒未达标的学生人数也差不多。”',
      answer: 'revise',
      hitMsg: '不对，秋雨班有 10 人未达标！',
      okMsg: '对的，秋雨班有一半人没达标。',
      viz: {
        kind: 'distribution',
        unit: '次',
        groups: [
          { name: '春风班 (20人)', avg: 10, ok: 20, fail: 0, stacks: [{ val: 8, count: 5, fail: false }, { val: 10, count: 10, fail: false }, { val: 12, count: 5, fail: false }] },
          { name: '秋雨班 (20人)', avg: 10, ok: 10, fail: 10, stacks: [{ val: 3, count: 10, fail: true }, { val: 17, count: 10, fail: false }] }
        ]
      }
    },
    // T10: 漏统计陷阱 (不对)
    {
      id: 'T10',
      type: 'coverage',
      title: '手工作品评分',
      story: '一班、二班各 30 人交作品（满分 30 分）。二班 30 份全评完，均分 22 分；一班只评完了 20 份，均分 24 分，还有 10 份未批改。',
      claim: '“按全班来算，一班这次手工作品的平均分比二班高。”',
      answer: 'insufficient',
      hitMsg: '不对，剩下 10 份没改可能直接拉低到 16 分！',
      okMsg: '对的，还有 10 份没批改没法直接比。',
      viz: {
        kind: 'coverage',
        unit: '分',
        groups: [
          { name: '二班 (全评完 30份)', knownOk: 30, knownFail: 0, unknown: 0, scoreLabel: '均分 22分', note: '全班成绩已确定', isWarn: false },
          { name: '一班 (10份待批改)', knownOk: 20, knownFail: 0, unknown: 10, scoreLabel: '可跌至 16分！', note: '若10份均低分，直接反超成垫底', isWarn: true }
        ]
      }
    },
    // T11: 看似分组有坑其实描述准确 (对)
    {
      id: 'T11',
      type: 'subgroup',
      title: '两届新生体能达标率',
      story: '去年和今年各有 20 名新生参加体能测试（全员参加）。去年总达标率 80%，今年总达标率 90%。',
      claim: '“今年总达标率高了，但普通生和特长生各自内部的达标率其实和去年一样。”',
      answer: 'maintain',
      hitMsg: '这次其实是对的！人家已经拆开说清楚“两类内部其实没变”。',
      okMsg: '对的，对方说得非常严谨准确。',
      viz: {
        kind: 'valid',
        unit: '%',
        groups: [
          { name: '去年 (总达标 80%)', avg: 80, subgroups: [{ label: '普通生', count: 16, avg: 75 }, { label: '特长生', count: 4, avg: 100 }] },
          { name: '今年 (总达标 90%)', avg: 90, subgroups: [{ label: '普通生', count: 8, avg: 75 }, { label: '特长生', count: 12, avg: 100 }] }
        ]
      }
    },
    // T12: 无坑对照 (对)
    {
      id: 'T12',
      type: 'valid',
      title: '实验操作达标对比',
      story: '甲、乙两班各 20 人参加实验操作考核（全员记录），两班动手较慢和较快的学生各 10 人。甲班总达标率 60%，乙班 80%。',
      claim: '“本次考核乙班总达标率高 20%，且较慢和较快两组里都是乙班达标率更高。”',
      answer: 'maintain',
      hitMsg: '这次其实是对的，两类学生都是乙班更高！',
      okMsg: '对的，数据齐全且方向完全一致。',
      viz: {
        kind: 'valid',
        unit: '%',
        groups: [
          { name: '甲班 (总达标 60%)', avg: 60, subgroups: [{ label: '动手较慢', count: 10, avg: 40 }, { label: '动手较快', count: 10, avg: 80 }] },
          { name: '乙班 (总达标 80%)', avg: 80, subgroups: [{ label: '动手较慢', count: 10, avg: 70 }, { label: '动手较快', count: 10, avg: 90 }] }
        ]
      }
    }
  ],

  // 无提示测验模式（8题新情境，直接测迁移能力）
  test: [
    {
      id: 'E1',
      type: 'distribution',
      title: '朗读流畅度测验的辅导名单',
      story: '晨光班和晚霞班各 20 人参加 10 分制朗读评分（全员完成）。低于 6 分需要一对一纠音。两班平均分都是 7.0 分。',
      claim: '“两班平均分一模一样，所以需要安排一对一纠音的人数也一样。”',
      answer: 'revise',
      viz: {
        kind: 'distribution',
        unit: '分',
        groups: [
          { name: '晨光班 (20人)', avg: 7.0, ok: 20, fail: 0 },
          { name: '晚霞班 (20人)', avg: 7.0, ok: 10, fail: 10 }
        ]
      }
    },
    {
      id: 'E2',
      type: 'coverage',
      title: '实验报告的按时提交率',
      story: '一班、二班名册各 30 人。二班 30 人全部核实，24 人按时提交（80%）。一班只收到了线上系统里 20 人的记录（18 人按时，占 90%），另有 10 人交的纸质版还没统计。',
      claim: '“按全班名册算，一班的按时提交率高于二班。”',
      answer: 'insufficient',
      viz: {
        kind: 'coverage',
        unit: '%',
        groups: [
          { name: '一班 (30人)', knownOk: 18, knownFail: 2, unknown: 10 },
          { name: '二班 (30人)', knownOk: 24, knownFail: 6, unknown: 0 }
        ]
      }
    },
    {
      id: 'E3',
      type: 'subgroup',
      title: '美术鉴赏赛的总分对比',
      story: 'A 社团和 B 社团各 20 人参加 10 分制鉴赏任务（全员交卷）。A 社团总均分 6.0，B 社团总均分 7.0。',
      claim: '“B 社团总分更高，说明在学过美术和没学过美术的成员里，B 社团都比 A 强。”',
      answer: 'revise',
      viz: {
        kind: 'subgroup',
        unit: '分',
        groups: [
          { name: 'A社团 (总均分 6.0)', avg: 6.0, subgroups: [{ label: '未学过', count: 15, avg: 5.0 }, { label: '学过', count: 5, avg: 9.0 }] },
          { name: 'B社团 (总均分 7.0)', avg: 7.0, subgroups: [{ label: '未学过', count: 5, avg: 4.0 }, { label: '学过', count: 15, avg: 8.0 }] }
        ]
      }
    },
    {
      id: 'E4',
      type: 'valid',
      title: '地图符号识别的达标对比',
      story: '甲、乙两班各 20 人完成地图符号测验（全员记录）。两班初学者和有经验者各占 10 人。甲班总体均分 62 分，乙班 68 分。',
      claim: '“本次测验乙班总体高 6 分，而且在初学者和有经验者两组里都是乙班更高。”',
      answer: 'maintain',
      viz: {
        kind: 'valid',
        unit: '分',
        groups: [
          { name: '甲班 (均分 62)', avg: 62, subgroups: [{ label: '初学者', count: 10, avg: 58 }, { label: '有经验', count: 10, avg: 66 }] },
          { name: '乙班 (均分 68)', avg: 68, subgroups: [{ label: '初学者', count: 10, avg: 64 }, { label: '有经验', count: 10, avg: 72 }] }
        ]
      }
    },
    {
      id: 'E5',
      type: 'coverage',
      title: '科学实验课的器材操作考核',
      story: '两班各 30 人参加 30 分制考核。乙班 30 份全部评完，均分 22 分。甲班只评完了 20 份，均分 24 分，还有 10 份作品待老师批改。',
      claim: '“按全班来算，甲班这次考核的平均分高于乙班。”',
      answer: 'insufficient',
      viz: {
        kind: 'coverage',
        unit: '分',
        groups: [
          { name: '甲班 (30人)', knownOk: 20, knownFail: 0, unknown: 10 },
          { name: '乙班 (30人)', knownOk: 30, knownFail: 0, unknown: 0 }
        ]
      }
    },
    {
      id: 'E6',
      type: 'subgroup',
      title: '两届学生的体能达标率',
      story: '去年和今年各有 20 名新生参加体能测试（全员参加）。去年总达标率 80%，今年总达标率 90%。',
      claim: '“今年总达标率提高了 10%，但体育特长生和普通生两类内部的达标率其实都和去年一模一样。”',
      answer: 'maintain',
      viz: {
        kind: 'valid',
        unit: '%',
        groups: [
          { name: '去年 (总达标 80%)', avg: 80, subgroups: [{ label: '普通生', count: 16, avg: 75 }, { label: '特长生', count: 4, avg: 100 }] },
          { name: '今年 (总达标 90%)', avg: 90, subgroups: [{ label: '普通生', count: 8, avg: 75 }, { label: '特长生', count: 12, avg: 100 }] }
        ]
      }
    },
    {
      id: 'E7',
      type: 'distribution',
      title: '口语讨论课的发言次数',
      story: '前一次和后一次讨论课各有 20 名学生（全员记录），平均每人发言都是 10 次。规定发言少于 5 次算“沉默学生”，需要老师点名引导。',
      claim: '“两次课平均发言次数一样，说明沉默学生的比例也一样。”',
      answer: 'revise',
      viz: {
        kind: 'distribution',
        unit: '次',
        groups: [
          { name: '前一次 (20人)', avg: 10, ok: 20, fail: 0 },
          { name: '后一次 (20人)', avg: 10, ok: 10, fail: 10 }
        ]
      }
    },
    {
      id: 'E8',
      type: 'valid',
      title: '键盘盲打任务的用时',
      story: '甲、乙两班各 20 人完成同一盲打任务（全员记录），两班新手和熟手各 10 人。甲班均用时 96 秒，乙班 84 秒。',
      claim: '“本次任务乙班平均比甲班快 12 秒，新手和熟手两组里也都是乙班更快。”',
      answer: 'maintain',
      viz: {
        kind: 'valid',
        unit: '秒',
        groups: [
          { name: '甲班 (均用 96秒)', avg: 96, subgroups: [{ label: '新手', count: 10, avg: 108 }, { label: '熟手', count: 10, avg: 84 }] },
          { name: '乙班 (均用 84秒)', avg: 84, subgroups: [{ label: '新手', count: 10, avg: 96 }, { label: '熟手', count: 10, avg: 72 }] }
        ]
      }
    }
  ]
};
