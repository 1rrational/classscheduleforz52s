window.SCHEDULE_DATA = {
  dateConfig: {
    semesterLabel: "2027 春季学期",
    semesterYear: 2027,
    weekCount: 18,
    // 收到新学期校历后填写第一周周一，例如 "03-01"。页面只显示 MM-DD。
    weekOneDate: null,
  },

  periods: [
    { number: 1, start: "8:00", end: "8:45" },
    { number: 2, start: "8:55", end: "9:40" },
    { number: 3, start: "10:00", end: "10:45" },
    { number: 4, start: "10:55", end: "11:40" },
    { number: 5, start: "13:30", end: "14:15" },
    { number: 6, start: "14:25", end: "15:10" },
    { number: 7, start: "15:30", end: "16:15" },
    { number: 8, start: "16:25", end: "17:10" },
    { number: 9, start: "18:00", end: "18:45" },
    { number: 10, start: "18:55", end: "19:40" },
    { number: 11, start: "19:50", end: "20:35" },
    { number: 12, start: "20:45", end: "21:30" },
  ],

  days: [
    { index: 1, short: "Mon", full: "周一" },
    { index: 2, short: "Tue", full: "周二" },
    { index: 3, short: "Wed", full: "周三" },
    { index: 4, short: "Thu", full: "周四" },
    { index: 5, short: "Fri", full: "周五" },
    { index: 6, short: "Sat", full: "周六" },
    { index: 7, short: "Sun", full: "周日" },
  ],

  categoryOrder: [
    "专业基础课",
    "专业核心课",
    "专业方向课",
    "必修",
    "选修（1）：思政理论",
    "选修（2）：体育",
    "选修（3）：教育",
    "选修（4）：计算机",
  ],

  courses: [
    {
      id: "university-physics-a1",
      name: "大学物理AⅠ",
      category: "专业课",
      subcategory: "专业基础课",
      attribute: "专业课-专业基础课",
      color: "blue",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 2, start: 1, end: 3 },
            { day: 4, start: 3, end: 4 },
          ],
          locations: [{ label: "", text: "电106" }],
          teachers: [{ label: "", text: "安维明" }],
        },
      ],
    },
    {
      id: "university-physics-lab-a",
      name: "大学物理实验A",
      category: "专业课",
      subcategory: "专业基础课",
      attribute: "专业课-专业基础课",
      color: "blue",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 3, start: 5, end: 8 }],
          locations: [
            {
              label: "第1周",
              text: "5-6节在十110（理论）；7-8节在普物实验室（实验）",
            },
            { label: "第2-16周", text: "普物实验室" },
          ],
          teachers: [{ label: "", text: "文件中未注明" }],
        },
      ],
    },
    {
      id: "mathematical-analysis-2",
      name: "数学分析Ⅱ",
      category: "专业课",
      subcategory: "专业核心课",
      attribute: "专业课-专业核心课",
      color: "purple",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 1, start: 3, end: 4 },
            { day: 3, start: 3, end: 4 },
            { day: 5, start: 1, end: 2 },
          ],
          locations: [{ label: "", text: "七302" }],
          teachers: [{ label: "", text: "张争茹" }],
        },
      ],
    },
    {
      id: "foundations-of-algebra-2",
      name: "代数学基础Ⅱ",
      category: "专业课",
      subcategory: "专业核心课",
      attribute: "专业课-专业核心课",
      color: "yellow",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 1, start: 1, end: 2 },
            { day: 3, start: 1, end: 2 },
          ],
          locations: [{ label: "", text: "七302" }],
          teachers: [{ label: "", text: "陆晴" }],
        },
      ],
    },
    {
      id: "analysis-seminar-1",
      name: "数学分析研讨课Ⅰ",
      category: "专业课",
      subcategory: "专业方向课",
      attribute: "专业课-专业方向课",
      color: "purple",
      status: "待定",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [],
          weekText: "文件中未注明",
          slots: [],
          locations: [{ label: "", text: "文件中未注明" }],
          teachers: [{ label: "", text: "文件中未注明" }],
        },
      ],
    },
    {
      id: "culture-course",
      name: "文化课",
      category: "通识课",
      subcategory: "必修",
      attribute: "通识课-必修",
      color: "green",
      status: "二选一（时段）",
      offerings: [
        {
          candidateLabel: "9-10节方案",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 2, start: 9, end: 10 }],
          locations: [{ label: "", text: "九402" }],
          teachers: [
            { label: "1-8周", text: "邢国忠" },
            { label: "9-16周", text: "田雨晴" },
          ],
        },
        {
          candidateLabel: "11-12节方案",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 2, start: 11, end: 12 }],
          locations: [{ label: "", text: "九402" }],
          teachers: [
            { label: "1-8周", text: "邢国忠" },
            { label: "9-16周", text: "田雨晴" },
          ],
        },
      ],
    },
    {
      id: "military-theory",
      name: "军事理论",
      category: "通识课",
      subcategory: "必修",
      attribute: "通识课-必修",
      color: "green",
      status: "二选一（时段）",
      offerings: [
        {
          candidateLabel: "5-6节方案",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 1, start: 5, end: 6 }],
          locations: [{ label: "", text: "学生活动中心" }],
          teachers: [{ label: "", text: "陈金波" }],
        },
        {
          candidateLabel: "7-8节方案",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 1, start: 7, end: 8 }],
          locations: [{ label: "", text: "学生活动中心" }],
          teachers: [{ label: "", text: "陈金波" }],
        },
      ],
    },
    {
      id: "academic-english-listening-speaking",
      name: "学术英语听说",
      category: "通识课",
      subcategory: "必修",
      attribute: "通识课-必修",
      color: "green",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 2, start: 5, end: 6 }],
          locations: [{ label: "", text: "四110" }],
          teachers: [{ label: "", text: "王筱晶" }],
        },
      ],
    },
    {
      id: "english-for-research",
      name: "研究用途英语",
      category: "通识课",
      subcategory: "必修",
      attribute: "通识课-必修",
      color: "green",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 2, start: 7, end: 8 }],
          locations: [{ label: "", text: "八111" }],
          teachers: [{ label: "", text: "张佳一" }],
        },
      ],
    },
    {
      id: "university-psychology-2",
      name: "大学心理Ⅱ",
      category: "通识课",
      subcategory: "必修",
      attribute: "通识课-必修",
      color: "green",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 8]],
          weekText: "第1-8周",
          slots: [{ day: 5, start: 3, end: 4 }],
          locations: [{ label: "", text: "八113" }],
          teachers: [{ label: "", text: "潘珊珊" }],
        },
      ],
    },
    {
      id: "labor-practice-education",
      name: "劳动实践教育",
      category: "通识课",
      subcategory: "必修",
      attribute: "通识课-必修",
      color: "green",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[3, 14]],
          weekText: "第3-14周",
          slots: [],
          timeNote: "自选",
          locations: [{ label: "", text: "自选" }],
          teachers: [{ label: "", text: "自选" }],
        },
      ],
    },
    {
      id: "situation-and-policy",
      name: "形势与政策",
      category: "通识课",
      subcategory: "选修（1）：思政理论",
      attribute: "通识课-选修（1）-思政理论",
      color: "green",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[7, 8]],
          weekText: "第7-8周",
          slots: [],
          timeNote: "不排时间（大概率周末）",
          locations: [{ label: "", text: "不排地点" }],
          teachers: [{ label: "", text: "潘珊珊" }],
        },
      ],
    },
    {
      id: "swimming-beginner",
      name: "游泳（初级）",
      category: "通识课",
      subcategory: "选修（2）：体育",
      attribute: "通识课-选修（2）-体育",
      color: "green",
      status: "二选一（类别）",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 5, start: 7, end: 8 }],
          locations: [{ label: "", text: "邱季端体育馆-游泳馆" }],
          teachers: [{ label: "", text: "代浩然" }],
        },
      ],
    },
    {
      id: "volleyball",
      name: "排球",
      category: "通识课",
      subcategory: "选修（2）：体育",
      attribute: "通识课-选修（2）-体育",
      color: "green",
      status: "二选一（类别）",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 5, start: 7, end: 8 }],
          locations: [{ label: "", text: "排球场" }],
          teachers: [{ label: "", text: "张晨铭" }],
        },
      ],
    },
    {
      id: "educational-psychology",
      name: "教育心理学",
      category: "通识课",
      subcategory: "选修（3）：教育",
      attribute: "通识课-选修（3）-教育",
      color: "green",
      status: "二选一（班次）",
      offerings: [
        {
          candidateLabel: "候选 1",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 5, start: 5, end: 6 }],
          locations: [
            { label: "单周", text: "九102" },
            { label: "双周", text: "线上" },
          ],
          teachers: [
            { label: "1-4、9-10、13-14周", text: "刘丽" },
            { label: "其余周", text: "王延培" },
          ],
        },
        {
          candidateLabel: "候选 2",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [{ day: 5, start: 5, end: 6 }],
          locations: [
            { label: "单周", text: "九103" },
            { label: "双周", text: "线上" },
          ],
          teachers: [
            { label: "1-8周", text: "阎崟" },
            { label: "9-16周", text: "龚高浪" },
          ],
        },
      ],
    },
    {
      id: "china-education-reform-development",
      name: "中国教育改革与发展",
      category: "通识课",
      subcategory: "选修（3）：教育",
      attribute: "通识课-选修（3）-教育",
      color: "green",
      status: "已提供",
      offerings: [
        {
          candidateLabel: "",
          weekRanges: [[1, 8]],
          weekText: "第1-8周",
          slots: [{ day: 5, start: 9, end: 10 }],
          locations: [
            { label: "1-4周", text: "九502" },
            { label: "5-8周", text: "线上" },
          ],
          teachers: [
            { label: "第1周", text: "李健" },
            { label: "第2周", text: "孙聪玲" },
            { label: "第3周", text: "薛二勇" },
            { label: "第4周", text: "谢正立" },
            { label: "5-8周", text: "谢正立" },
          ],
        },
      ],
    },
    {
      id: "general-ai-a",
      name: "人工智能通识A",
      category: "通识课",
      subcategory: "选修（4）：计算机",
      attribute: "通识课-选修（4）-计算机",
      color: "green",
      status: "二选一（类别）",
      offerings: [
        {
          candidateLabel: "候选 1",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 1, start: 9, end: 10, session: "理论" },
            { day: 1, start: 11, end: 12, session: "上机" },
          ],
          locations: [
            { label: "理论", text: "九402" },
            { label: "上机", text: "九001" },
          ],
          teachers: [{ label: "", text: "待定" }],
        },
        {
          candidateLabel: "候选 2",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 1, start: 9, end: 10, session: "理论" },
            { day: 1, start: 11, end: 12, session: "上机" },
          ],
          locations: [
            { label: "理论", text: "九403" },
            { label: "上机", text: "九002" },
          ],
          teachers: [{ label: "", text: "待定" }],
        },
      ],
    },
    {
      id: "algorithm-programming-c",
      name: "算法与程序设计（C）",
      category: "通识课",
      subcategory: "选修（4）：计算机",
      attribute: "通识课-选修（4）-计算机",
      color: "green",
      status: "二选一（类别）",
      offerings: [
        {
          candidateLabel: "候选 1",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 4, start: 5, end: 6, session: "理论" },
            { day: 4, start: 7, end: 7, session: "上机" },
          ],
          locations: [
            { label: "理论", text: "九402" },
            { label: "上机", text: "九202/九203" },
          ],
          teachers: [{ label: "", text: "刘玉铭" }],
        },
        {
          candidateLabel: "候选 2",
          weekRanges: [[1, 16]],
          weekText: "第1-16周",
          slots: [
            { day: 4, start: 5, end: 6, session: "理论" },
            { day: 4, start: 7, end: 7, session: "上机" },
          ],
          locations: [
            { label: "理论", text: "九403" },
            { label: "上机", text: "九001/九002" },
          ],
          teachers: [{ label: "", text: "李方轶" }],
        },
      ],
    },
  ],

  priorityLead: "最先选：劳动实践教育",

  selectionPriority: [
    {
      title: "通识课-选修（2）：体育",
      items: ["游泳（初级）", "排球"],
    },
    {
      title: "通识课-选修（3）：教育",
      items: ["教育心理学", "中国教育改革与发展"],
    },
    {
      title: "通识课-选修（4）：计算机",
      items: ["人工智能通识A", "算法与程序设计（C）"],
    },
    {
      title: "通识课-选修（1）：思政理论",
      items: ["形势与政策"],
    },
    {
      title: "通识课-必修",
      items: [
        "大学心理Ⅱ",
        "文化课（优先选9-10节）",
        "军事理论（优先选7-8节）",
        "研究用途英语",
        "学术英语听说",
      ],
    },
    {
      title: "专业课-专业基础课",
      items: [],
    },
    {
      title: "专业课-专业核心课",
      items: [],
    },
    {
      title: "专业课-专业方向课",
      items: [],
    },
  ],

  priorityNote:
    "若同一门课有两个或多个时间/地点/教师，但未写“优先选……”，则二者并列，正式选课时选择其一即可。",

  changelog: [
    {
      updatedAt: "2026-12-18 12:02",
      summary: "全屏展开课程详情时自动压缩表格比例使全部信息落在一页内，折叠后恢复较大字号和留白。",
    },
    {
      updatedAt: "2026-12-18 07:49",
      summary: "撤销全屏切周时的所有翻页效果，保留滚轮、触摸、点击与回到本周的即时切换。",
    },
    {
      updatedAt: "2026-12-16 18:44",
      summary: "卷角纸片加入真实三维透视旋转、弯曲轮廓和正反两面，旧页课程内容随纸角抬起并翻面。",
    },
    {
      updatedAt: "2026-12-16 18:40",
      summary: "完成 StPageFlip 曲面翻页集成并校准 0.4 秒、0.7 秒结束时机，确保下一页输入不会被延迟锁定。",
    },
    {
      updatedAt: "2026-12-16 18:39",
      summary: "改用本地 StPageFlip 曲面网格引擎，旧页以完整不透明 HTML 纸面真实卷起并翻到另一侧。",
    },
    {
      updatedAt: "2026-12-16 18:29",
      summary: "卷页阶段将旧页面与纸角保持完全不透明，只在纸角实际揭开处显示新一周内容。",
    },
    {
      updatedAt: "2026-12-16 18:25",
      summary: "卷页动画改为承载旧页面真实内容的弧形纸角，课程卡随纸角弯曲、变暗并翻转，底层显露新一周。",
    },
    {
      updatedAt: "2026-12-16 18:20",
      summary: "为脚本、样式和数据文件添加版本参数，确保浏览器加载新的纸张卷页效果而不是旧缓存。",
    },
    {
      updatedAt: "2026-12-16 18:13",
      summary: "将全屏切周动画改为带弯曲纸角与阴影的纸张卷页效果，保留 0.4 秒和 0.7 秒时长。",
    },
    {
      updatedAt: "2026-12-16 18:09",
      summary: "全屏切换周次加入无声翻页动画，放大并固定课程文字，同时移除实践教育（思政）的全部网页内容。",
    },
    {
      updatedAt: "2026-12-15 14:05",
      summary: "拆分人工智能通识A两个方案，明确算法与程序设计的方案对应关系，并将“最先选”提示改为柔和红色背景。",
    },
    {
      updatedAt: "2026-12-14 18:20",
      summary: "同步劳动实践教育自选安排与选课优先级，并将算法与程序设计两个理论与上机方案改为同时段折叠展示。",
    },
    {
      updatedAt: "2026-12-14 17:17",
      summary: "在附录中新增更新日志区域，并建立按时间倒序记录后续改动的列表。",
    },
  ],
};
