"use strict";
// Progressive controls. The generator already rendered both runs in every row.
(() => {
  const study = {
  "pairs": 3142,
  "complete": true,
  "rows": [
    {
      "index": 1,
      "workload": "broad/cold",
      "description": "Cold check \u00b7 50,003 lines",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 101423625,
          "blood_p50_ns": 367623667,
          "sd_p95_ns": 116862625,
          "blood_p95_ns": 401464208,
          "ratio": 3.6246354535247582,
          "lo": 3.330457449331464,
          "hi": 3.834210132008912,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 121291375,
          "blood_p50_ns": 442746541,
          "sd_p95_ns": 150426542,
          "blood_p95_ns": 562275292,
          "ratio": 3.6502722555499103,
          "lo": 3.4453381654918975,
          "hi": 3.7945976567901285,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 2,
      "workload": "broad/warm",
      "description": "Warm check \u00b7 50,003 lines",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 6311291,
          "blood_p50_ns": 15735167,
          "sd_p95_ns": 7739459,
          "blood_p95_ns": 19425292,
          "ratio": 2.493177227923732,
          "lo": 2.397726278458919,
          "hi": 2.6304011259444815,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 8324875,
          "blood_p50_ns": 20640042,
          "sd_p95_ns": 11028708,
          "blood_p95_ns": 28025375,
          "ratio": 2.479321551374645,
          "lo": 2.350601258434644,
          "hi": 2.683804021081398,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 3,
      "workload": "broad/body",
      "description": "Function body edit",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 8057166,
          "blood_p50_ns": 15763875,
          "sd_p95_ns": 9738500,
          "blood_p95_ns": 19128167,
          "ratio": 1.9565036887660003,
          "lo": 1.8250540735576992,
          "hi": 2.065200403737831,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 10325708,
          "blood_p50_ns": 20620625,
          "sd_p95_ns": 16475041,
          "blood_p95_ns": 31745833,
          "ratio": 1.9970180253015095,
          "lo": 1.8291562209635681,
          "hi": 2.1109540539920557,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 4,
      "workload": "broad/signature",
      "description": "Reject a signature error",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 6453416,
          "blood_p50_ns": 35454541,
          "sd_p95_ns": 7893750,
          "blood_p95_ns": 42689750,
          "ratio": 5.493918414681465,
          "lo": 5.082072266182969,
          "hi": 5.886565967543391,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 8438292,
          "blood_p50_ns": 45164958,
          "sd_p95_ns": 12982500,
          "blood_p95_ns": 57757792,
          "ratio": 5.3523815009008935,
          "lo": 5.086162879492174,
          "hi": 5.623360380852443,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 5,
      "workload": "broad/build",
      "description": "Edited native build",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 62358333,
          "blood_p50_ns": 94720083,
          "sd_p95_ns": 74099000,
          "blood_p95_ns": 108583250,
          "ratio": 1.518964321897444,
          "lo": 1.1588052200085175,
          "hi": 1.8167054914187424,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 71112875,
          "blood_p50_ns": 102827667,
          "sd_p95_ns": 84092792,
          "blood_p95_ns": 129268584,
          "ratio": 1.4459782001501134,
          "lo": 1.354366576623344,
          "hi": 1.5494730179755332,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 6,
      "workload": "broad/test",
      "description": "Filtered native test",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 221977167,
          "blood_p50_ns": 123342500,
          "sd_p95_ns": 291699041,
          "blood_p95_ns": 135242292,
          "ratio": 0.5556539966112821,
          "lo": 0.4877231068538363,
          "hi": 0.5973483976229975,
          "tail_warning": true,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 110335500,
          "blood_p50_ns": 140632042,
          "sd_p95_ns": 195595750,
          "blood_p95_ns": 167832167,
          "ratio": 1.2745856229409391,
          "lo": 1.1010688728399947,
          "hi": 1.3386084068894033,
          "tail_warning": true,
          "noisy": false
        }
      ]
    },
    {
      "index": 7,
      "workload": "broad/tiny-check",
      "description": "Tiny program \u00b7 check",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 3766334,
          "blood_p50_ns": 12982583,
          "sd_p95_ns": 4038333,
          "blood_p95_ns": 15479417,
          "ratio": 3.447007886183222,
          "lo": 3.2689726690205307,
          "hi": 3.657188337014238,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0011393041615533,
          "aa_lo": 0.9123712122400679,
          "aa_hi": 1.0796225002852982
        },
        {
          "window": 2,
          "sd_p50_ns": 4051500,
          "blood_p50_ns": 14695750,
          "sd_p95_ns": 4478917,
          "blood_p95_ns": 15848041,
          "ratio": 3.6272368258669627,
          "lo": 3.3785710352911096,
          "hi": 3.9282817792556424,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9861880784894483,
          "aa_lo": 0.8975706741397926,
          "aa_hi": 1.074933960415442
        }
      ]
    },
    {
      "index": 8,
      "workload": "broad/tiny-build",
      "description": "Tiny program \u00b7 build",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 41407500,
          "blood_p50_ns": 85057375,
          "sd_p95_ns": 50419833,
          "blood_p95_ns": 103532375,
          "ratio": 2.0541538368653023,
          "lo": 1.8300854606368537,
          "hi": 2.4330337577346897,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9852643361709835,
          "aa_lo": 0.844674301839556,
          "aa_hi": 1.1162211951696193
        },
        {
          "window": 2,
          "sd_p50_ns": 30185000,
          "blood_p50_ns": 81790166,
          "sd_p95_ns": 36587083,
          "blood_p95_ns": 92500500,
          "ratio": 2.7096294848434654,
          "lo": 2.5098727099737275,
          "hi": 2.86939271289369,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9963792612224615,
          "aa_lo": 0.9331639265312195,
          "aa_hi": 1.0543852468308987
        }
      ]
    },
    {
      "index": 9,
      "workload": "broad/routing-check",
      "description": "Router \u00b7 check",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4066458,
          "blood_p50_ns": 13798583,
          "sd_p95_ns": 4753541,
          "blood_p95_ns": 15621041,
          "ratio": 3.393268293930492,
          "lo": 3.039462652075829,
          "hi": 3.514003215083398,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0394591558550463,
          "aa_lo": 0.9260584648598058,
          "aa_hi": 1.0769365187713311
        },
        {
          "window": 2,
          "sd_p50_ns": 3918750,
          "blood_p50_ns": 13755709,
          "sd_p95_ns": 4569000,
          "blood_p95_ns": 15583417,
          "ratio": 3.5102287719298246,
          "lo": 3.2737910431284885,
          "hi": 3.7630838446981474,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0150451036682615,
          "aa_lo": 0.9419421642922098,
          "aa_hi": 1.1097557333333334
        }
      ]
    },
    {
      "index": 10,
      "workload": "broad/routing-build",
      "description": "Router \u00b7 build",
      "pairs": 62,
      "expected": 62,
      "status": "noisy",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 37842542,
          "blood_p50_ns": 93750791,
          "sd_p95_ns": 48265625,
          "blood_p95_ns": 108749458,
          "ratio": 2.4773914765028207,
          "lo": 2.109900837510869,
          "hi": 2.8643829294009437,
          "tail_warning": false,
          "noisy": true,
          "aa_ratio": 1.0537512252744543,
          "aa_lo": 0.8562111313209453,
          "aa_hi": 1.2931569540930403
        },
        {
          "window": 2,
          "sd_p50_ns": 31243750,
          "blood_p50_ns": 80408667,
          "sd_p95_ns": 34964042,
          "blood_p95_ns": 94263500,
          "ratio": 2.5735920624124824,
          "lo": 2.4702711578368692,
          "hi": 2.7123394165368016,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9922424484896979,
          "aa_lo": 0.9411583968590201,
          "aa_hi": 1.0446613374752203
        }
      ]
    },
    {
      "index": 11,
      "workload": "broad/generic-check",
      "description": "Generics \u00b7 check",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 3485084,
          "blood_p50_ns": 11520583,
          "sd_p95_ns": 4113042,
          "blood_p95_ns": 12828958,
          "ratio": 3.305683019404984,
          "lo": 3.1854453498173645,
          "hi": 3.5139495372071807,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9768895096933101,
          "aa_lo": 0.9209031069939703,
          "aa_hi": 1.0323773803300504
        },
        {
          "window": 2,
          "sd_p50_ns": 3693625,
          "blood_p50_ns": 12614625,
          "sd_p95_ns": 4077292,
          "blood_p95_ns": 14196083,
          "ratio": 3.4152424785948763,
          "lo": 3.192023396323435,
          "hi": 3.63184487844892,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0340224034654304,
          "aa_lo": 0.9459379625982915,
          "aa_hi": 1.1366702626638971
        }
      ]
    },
    {
      "index": 12,
      "workload": "broad/generic-build",
      "description": "Generics \u00b7 build",
      "pairs": 62,
      "expected": 62,
      "status": "noisy",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 41579917,
          "blood_p50_ns": 93558750,
          "sd_p95_ns": 47445667,
          "blood_p95_ns": 103808542,
          "ratio": 2.250094679121173,
          "lo": 2.0838109747773452,
          "hi": 2.579452119760187,
          "tail_warning": false,
          "noisy": true,
          "aa_ratio": 0.9388216191003941,
          "aa_lo": 0.8463961020409272,
          "aa_hi": 1.0621514843006552
        },
        {
          "window": 2,
          "sd_p50_ns": 30305125,
          "blood_p50_ns": 79529292,
          "sd_p95_ns": 33890708,
          "blood_p95_ns": 92549708,
          "ratio": 2.6242852322833183,
          "lo": 2.5044679240009153,
          "hi": 2.791681900986622,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0199608482063678,
          "aa_lo": 0.9643949317958953,
          "aa_hi": 1.0784658526307027
        }
      ]
    },
    {
      "index": 13,
      "workload": "broad/flat",
      "description": "Flat directory",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4907792,
          "blood_p50_ns": 4355667,
          "sd_p95_ns": 5116583,
          "blood_p95_ns": 4670417,
          "ratio": 0.8875003260121863,
          "lo": 0.862209049545806,
          "hi": 0.9055572767104096,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0021478090351017,
          "aa_lo": 0.9692310248411397,
          "aa_hi": 1.0254650933982046
        },
        {
          "window": 2,
          "sd_p50_ns": 5007750,
          "blood_p50_ns": 4513708,
          "sd_p95_ns": 5473792,
          "blood_p95_ns": 5159709,
          "ratio": 0.9013445160001997,
          "lo": 0.8684090064161737,
          "hi": 0.9701712345863911,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0117152413758674,
          "aa_lo": 0.9631269384846027,
          "aa_hi": 1.09201458888172
        }
      ]
    },
    {
      "index": 14,
      "workload": "broad/nested",
      "description": "Nested directory",
      "pairs": 62,
      "expected": 62,
      "status": "Blood",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4710625,
          "blood_p50_ns": 3836833,
          "sd_p95_ns": 5140084,
          "blood_p95_ns": 4156541,
          "ratio": 0.8145061430277298,
          "lo": 0.7788452860683027,
          "hi": 0.8503889212524798,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0038300650126044,
          "aa_lo": 0.9574439571856677,
          "aa_hi": 1.0668692500156431
        },
        {
          "window": 2,
          "sd_p50_ns": 4866959,
          "blood_p50_ns": 4029083,
          "sd_p95_ns": 5809750,
          "blood_p95_ns": 4546333,
          "ratio": 0.8278440397792544,
          "lo": 0.7815954389965792,
          "hi": 0.8688083150017673,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 0.999400652440261,
          "aa_lo": 0.9564034580696696,
          "aa_hi": 1.0642025367698067
        }
      ]
    },
    {
      "index": 15,
      "workload": "broad/gzip",
      "description": "Gzip",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4439500,
          "blood_p50_ns": 6125458,
          "sd_p95_ns": 4771125,
          "blood_p95_ns": 6376416,
          "ratio": 1.3797630363779705,
          "lo": 1.294956793090501,
          "hi": 1.4501865756476862,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 4087500,
          "blood_p50_ns": 5481875,
          "sd_p95_ns": 4510084,
          "blood_p95_ns": 5988709,
          "ratio": 1.341131498470948,
          "lo": 1.290469260534825,
          "hi": 1.3827244885151249,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 16,
      "workload": "broad/default",
      "description": "Fresh HTTPS \u00b7 default",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 13695458,
          "blood_p50_ns": 14353125,
          "sd_p95_ns": 15976666,
          "blood_p95_ns": 16846291,
          "ratio": 1.048020810987117,
          "lo": 0.8492512140756499,
          "hi": 1.1867318151172548,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 15957375,
          "blood_p50_ns": 17055625,
          "sd_p95_ns": 17536959,
          "blood_p95_ns": 18954625,
          "ratio": 1.0688239763745604,
          "lo": 0.9251769230001814,
          "hi": 1.2665111475282824,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 17,
      "workload": "broad/x25519",
      "description": "Fresh HTTPS \u00b7 matched",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 12527292,
          "blood_p50_ns": 13319500,
          "sd_p95_ns": 14757375,
          "blood_p95_ns": 17465958,
          "ratio": 1.0632385674413911,
          "lo": 0.8752287686694432,
          "hi": 1.2306722586355876,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 13189750,
          "blood_p50_ns": 14829542,
          "sd_p95_ns": 15714916,
          "blood_p95_ns": 16613750,
          "ratio": 1.1243232055194374,
          "lo": 0.9673432136460337,
          "hi": 1.2853611314158588,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 18,
      "workload": "broad/raytracer",
      "description": "Ray tracer",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 6952833,
          "blood_p50_ns": 16368583,
          "sd_p95_ns": 7622083,
          "blood_p95_ns": 19922708,
          "ratio": 2.3542321525628473,
          "lo": 2.207973823964961,
          "hi": 2.475612414900731,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 6382583,
          "blood_p50_ns": 15607041,
          "sd_p95_ns": 6815417,
          "blood_p95_ns": 18075208,
          "ratio": 2.445254687639785,
          "lo": 2.1116633577633825,
          "hi": 2.6134739468072263,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 19,
      "workload": "broad/infer",
      "description": "Inference",
      "pairs": 62,
      "expected": 62,
      "status": "Blood",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4560417,
          "blood_p50_ns": 3452834,
          "sd_p95_ns": 4914750,
          "blood_p95_ns": 4184292,
          "ratio": 0.7571312009406157,
          "lo": 0.7076971548346707,
          "hi": 0.8039627982023225,
          "tail_warning": true,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 4017792,
          "blood_p50_ns": 3175625,
          "sd_p95_ns": 4947167,
          "blood_p95_ns": 3800000,
          "ratio": 0.7903905926439199,
          "lo": 0.7150294766424284,
          "hi": 0.862059745431988,
          "tail_warning": true,
          "noisy": false
        }
      ]
    },
    {
      "index": 20,
      "workload": "broad/web_mcp",
      "description": "Web MCP \u00b7 1,024 items",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 3370625,
          "blood_p50_ns": 3643708,
          "sd_p95_ns": 3617542,
          "blood_p95_ns": 4158625,
          "ratio": 1.0810185054700538,
          "lo": 1.0161033791310805,
          "hi": 1.1469980646837092,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 3368500,
          "blood_p50_ns": 3380583,
          "sd_p95_ns": 3910584,
          "blood_p95_ns": 4011875,
          "ratio": 1.003587056553362,
          "lo": 0.8977345585793244,
          "hi": 1.230681971386526,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 21,
      "workload": "broad/tui",
      "description": "Terminal snapshot",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 3070000,
          "blood_p50_ns": 3038709,
          "sd_p95_ns": 3534291,
          "blood_p95_ns": 3643125,
          "ratio": 0.9898074918566775,
          "lo": 0.9166928125,
          "hi": 1.0650627712137486,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 2783125,
          "blood_p50_ns": 2714542,
          "sd_p95_ns": 3247209,
          "blood_p95_ns": 3366667,
          "ratio": 0.975357556703346,
          "lo": 0.9053106498809119,
          "hi": 1.0796612315537804,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 22,
      "workload": "broad/sdu",
      "description": "Recursive disk usage",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 5625000,
          "blood_p50_ns": 9795750,
          "sd_p95_ns": 6495708,
          "blood_p95_ns": 11522917,
          "ratio": 1.7414666666666667,
          "lo": 1.5467195419063748,
          "hi": 1.946210377864843,
          "tail_warning": false,
          "noisy": false
        },
        {
          "window": 2,
          "sd_p50_ns": 5158083,
          "blood_p50_ns": 8919667,
          "sd_p95_ns": 6674750,
          "blood_p95_ns": 10277000,
          "ratio": 1.7292600758847811,
          "lo": 1.4455471202061128,
          "hi": 1.916638791447958,
          "tail_warning": false,
          "noisy": false
        }
      ]
    },
    {
      "index": 23,
      "workload": "focus/million",
      "description": "Warm check \u00b7 1M lines",
      "pairs": 122,
      "expected": 122,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 6856416,
          "blood_p50_ns": 9317959,
          "sd_p95_ns": 8042166,
          "blood_p95_ns": 11048500,
          "ratio": 1.3590130762194126,
          "lo": 1.2821277322618996,
          "hi": 1.4629070247400306,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9789492061158482,
          "aa_lo": 0.9256057469864848,
          "aa_hi": 1.0308465338457526
        },
        {
          "window": 2,
          "sd_p50_ns": 7132041,
          "blood_p50_ns": 9774583,
          "sd_p95_ns": 8885292,
          "blood_p95_ns": 10962417,
          "ratio": 1.3705169389800198,
          "lo": 1.3198904590478775,
          "hi": 1.421073855931821,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0091196895811452,
          "aa_lo": 0.9676956598960919,
          "aa_hi": 1.0501710536121514
        }
      ]
    },
    {
      "index": 24,
      "workload": "focus/mcp-1024",
      "description": "Web MCP \u00b7 1,024 items",
      "pairs": 122,
      "expected": 122,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 2683542,
          "blood_p50_ns": 2888625,
          "sd_p95_ns": 2867208,
          "blood_p95_ns": 3048750,
          "ratio": 1.0764225042872442,
          "lo": 1.0541865088538536,
          "hi": 1.097362756703664,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0025771908917394,
          "aa_lo": 0.9849541354848571,
          "aa_hi": 1.0220292743490051
        },
        {
          "window": 2,
          "sd_p50_ns": 3191917,
          "blood_p50_ns": 3438750,
          "sd_p95_ns": 3507000,
          "blood_p95_ns": 3768792,
          "ratio": 1.0773306448757909,
          "lo": 1.0352768392220102,
          "hi": 1.1295604960784003,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9956007628017897,
          "aa_lo": 0.9624857521116302,
          "aa_hi": 1.031809224572004
        }
      ]
    },
    {
      "index": 25,
      "workload": "focus/mcp-4096",
      "description": "Web MCP \u00b7 4,096 items",
      "pairs": 122,
      "expected": 122,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4832125,
          "blood_p50_ns": 5364708,
          "sd_p95_ns": 5008000,
          "blood_p95_ns": 5613208,
          "ratio": 1.1102171404920196,
          "lo": 1.0942040106404747,
          "hi": 1.1264944854547752,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0010260496158523,
          "aa_lo": 0.9839403924787175,
          "aa_hi": 1.0203571634250412
        },
        {
          "window": 2,
          "sd_p50_ns": 5697500,
          "blood_p50_ns": 6262583,
          "sd_p95_ns": 6258584,
          "blood_p95_ns": 6739292,
          "ratio": 1.099180868802106,
          "lo": 1.0798030941944585,
          "hi": 1.124350402234072,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9820535322509872,
          "aa_lo": 0.9631929274453445,
          "aa_hi": 1.0126299981148996
        }
      ]
    },
    {
      "index": 26,
      "workload": "focus/default",
      "description": "Fresh HTTPS \u00b7 default",
      "pairs": 122,
      "expected": 122,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 20276542,
          "blood_p50_ns": 23492375,
          "sd_p95_ns": 26648875,
          "blood_p95_ns": 28728834,
          "ratio": 1.1585986900527714,
          "lo": 1.0237897566557455,
          "hi": 1.2105005491088559,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0270961389767546,
          "aa_lo": 0.88148887570399,
          "aa_hi": 1.1073461592852882
        },
        {
          "window": 2,
          "sd_p50_ns": 18373667,
          "blood_p50_ns": 20202583,
          "sd_p95_ns": 33880333,
          "blood_p95_ns": 34258167,
          "ratio": 1.0995400645935294,
          "lo": 1.004851857810125,
          "hi": 1.2241732912850078,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9903756827638163,
          "aa_lo": 0.8951732901701193,
          "aa_hi": 1.145011630723757
        }
      ]
    },
    {
      "index": 27,
      "workload": "focus/matched",
      "description": "Fresh HTTPS \u00b7 matched",
      "pairs": 122,
      "expected": 122,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 20152708,
          "blood_p50_ns": 22008417,
          "sd_p95_ns": 26761500,
          "blood_p95_ns": 29318458,
          "ratio": 1.0920823643155053,
          "lo": 1.011451756651787,
          "hi": 1.2411245988422381,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0261668555908219,
          "aa_lo": 0.9302044853079222,
          "aa_hi": 1.1372051347878396
        },
        {
          "window": 2,
          "sd_p50_ns": 19251584,
          "blood_p50_ns": 20632459,
          "sd_p95_ns": 35184917,
          "blood_p95_ns": 36376875,
          "ratio": 1.0717278640552383,
          "lo": 0.991834212677875,
          "hi": 1.2012134466026154,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0102696484611344,
          "aa_lo": 0.8892233217587964,
          "aa_hi": 1.1456141570536231
        }
      ]
    },
    {
      "index": 28,
      "workload": "focus/fresh-matched",
      "description": "Fresh HTTPS \u00b7 ticket control",
      "pairs": 122,
      "expected": 122,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 19946875,
          "blood_p50_ns": 22523000,
          "sd_p95_ns": 25356000,
          "blood_p95_ns": 28522833,
          "ratio": 1.1291493028356572,
          "lo": 1.0011071047461075,
          "hi": 1.2670398889415062,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9920705874980417,
          "aa_lo": 0.862728935744247,
          "aa_hi": 1.1264609057235344
        },
        {
          "window": 2,
          "sd_p50_ns": 18133875,
          "blood_p50_ns": 19872334,
          "sd_p95_ns": 33672042,
          "blood_p95_ns": 36109875,
          "ratio": 1.095868037030144,
          "lo": 1.0094840099814946,
          "hi": 1.2217244547539758,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.017111124897464,
          "aa_lo": 0.9101545590050514,
          "aa_hi": 1.142953870930185
        }
      ]
    },
    {
      "index": 29,
      "workload": "focus/keep-default",
      "description": "Persistent HTTPS \u00b7 default",
      "pairs": 122,
      "expected": 122,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 8403167,
          "blood_p50_ns": 10096333,
          "sd_p95_ns": 10806042,
          "blood_p95_ns": 15063083,
          "ratio": 1.201491413891929,
          "lo": 1.0884788737849422,
          "hi": 1.3320944717928922,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9889623757328636,
          "aa_lo": 0.9207652314642805,
          "aa_hi": 1.1149933455391645
        },
        {
          "window": 2,
          "sd_p50_ns": 7569833,
          "blood_p50_ns": 9531500,
          "sd_p95_ns": 16197417,
          "blood_p95_ns": 19207792,
          "ratio": 1.2591427049975872,
          "lo": 1.0853461633914234,
          "hi": 1.438037074785701,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9934443732114038,
          "aa_lo": 0.8738892727410813,
          "aa_hi": 1.1364306555213375
        }
      ]
    },
    {
      "index": 30,
      "workload": "focus/keep-matched",
      "description": "Persistent HTTPS \u00b7 matched",
      "pairs": 122,
      "expected": 122,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 8732958,
          "blood_p50_ns": 10306667,
          "sd_p95_ns": 11286291,
          "blood_p95_ns": 13481584,
          "ratio": 1.1802034316436654,
          "lo": 1.0815788257886754,
          "hi": 1.3636336865312477,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0138651760377182,
          "aa_lo": 0.9344754705996648,
          "aa_hi": 1.1147114385378982
        },
        {
          "window": 2,
          "sd_p50_ns": 7927458,
          "blood_p50_ns": 9671917,
          "sd_p95_ns": 16172000,
          "blood_p95_ns": 18526250,
          "ratio": 1.2200527583999814,
          "lo": 1.0781598778448338,
          "hi": 1.3169310717686362,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9781193416603405,
          "aa_lo": 0.8764856522644147,
          "aa_hi": 1.0843743667548775
        }
      ]
    },
    {
      "index": 31,
      "workload": "clients/fresh",
      "description": "Fresh HTTPS \u00b7 8 clients",
      "pairs": 122,
      "expected": 122,
      "status": "Blood",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 5298791,
          "blood_p50_ns": 3328958,
          "sd_p95_ns": 6096125,
          "blood_p95_ns": 3782833,
          "ratio": 0.6282485948209695,
          "lo": 0.5934117093507427,
          "hi": 0.6596610020362026,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.025060811041613,
          "aa_lo": 0.9517590339892665,
          "aa_hi": 1.0656387725081997
        },
        {
          "window": 2,
          "sd_p50_ns": 6228334,
          "blood_p50_ns": 3898500,
          "sd_p95_ns": 7061750,
          "blood_p95_ns": 4504041,
          "ratio": 0.625929823288218,
          "lo": 0.5958512160228898,
          "hi": 0.6497858014679367,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0011104093004646,
          "aa_lo": 0.9778895897831096,
          "aa_hi": 1.0653118279569893
        }
      ]
    },
    {
      "index": 32,
      "workload": "clients/keep",
      "description": "Persistent HTTPS \u00b7 8 clients",
      "pairs": 122,
      "expected": 122,
      "status": "Blood",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 4276542,
          "blood_p50_ns": 3379583,
          "sd_p95_ns": 5035000,
          "blood_p95_ns": 3892958,
          "ratio": 0.7902606825795233,
          "lo": 0.7705552666551106,
          "hi": 0.8249753237360049,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 0.9984118009363641,
          "aa_lo": 0.9601647944515249,
          "aa_hi": 1.0184758345823024
        },
        {
          "window": 2,
          "sd_p50_ns": 2959250,
          "blood_p50_ns": 2368042,
          "sd_p95_ns": 3214792,
          "blood_p95_ns": 2541208,
          "ratio": 0.8002169468615359,
          "lo": 0.7775351862011477,
          "hi": 0.820111239859357,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 0.9974094787530624,
          "aa_lo": 0.9751321907100934,
          "aa_hi": 1.02543536072746
        }
      ]
    },
    {
      "index": 33,
      "workload": "history/kv",
      "description": "Key-value store",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 12181833,
          "blood_p50_ns": 21859709,
          "sd_p95_ns": 19690458,
          "blood_p95_ns": 33037708,
          "ratio": 1.794451541077603,
          "lo": 1.6546723419132108,
          "hi": 2.185962249179795,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.966213376919549,
          "aa_lo": 0.8883836422212634,
          "aa_hi": 1.1116551263601189
        },
        {
          "window": 2,
          "sd_p50_ns": 11313709,
          "blood_p50_ns": 20501417,
          "sd_p95_ns": 17597750,
          "blood_p95_ns": 28925125,
          "ratio": 1.812086292832881,
          "lo": 1.6444788601517732,
          "hi": 1.8840019547736462,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.006743235131821,
          "aa_lo": 0.9437399990963429,
          "aa_hi": 1.0712322132315237
        }
      ]
    },
    {
      "index": 34,
      "workload": "history/sql",
      "description": "SQL",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 7142375,
          "blood_p50_ns": 96779708,
          "sd_p95_ns": 8870125,
          "blood_p95_ns": 104831541,
          "ratio": 13.550073749978123,
          "lo": 11.921526623884802,
          "hi": 14.670117542625054,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0424053623619594,
          "aa_lo": 0.8751808763666232,
          "aa_hi": 1.1660339844633643
        },
        {
          "window": 2,
          "sd_p50_ns": 7363125,
          "blood_p50_ns": 101883750,
          "sd_p95_ns": 9689375,
          "blood_p95_ns": 106477958,
          "ratio": 13.83702571937866,
          "lo": 11.733028298273329,
          "hi": 15.51397558155949,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.043069348951702,
          "aa_lo": 0.8529474713884858,
          "aa_hi": 1.1684123435492104
        }
      ]
    },
    {
      "index": 35,
      "workload": "history/regex",
      "description": "Regex \u00b7 400,000 events",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 3182583,
          "blood_p50_ns": 3510334,
          "sd_p95_ns": 3689875,
          "blood_p95_ns": 4027250,
          "ratio": 1.1029827030434085,
          "lo": 1.0188256111047553,
          "hi": 1.1829328167608544,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.0061795717503677,
          "aa_lo": 0.9485405895268685,
          "aa_hi": 1.0685688716281818
        },
        {
          "window": 2,
          "sd_p50_ns": 3249875,
          "blood_p50_ns": 3479667,
          "sd_p95_ns": 3876500,
          "blood_p95_ns": 4029083,
          "ratio": 1.070707950305781,
          "lo": 1.0019565117854448,
          "hi": 1.1316905736077634,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9998076849109581,
          "aa_lo": 0.9373631374259441,
          "aa_hi": 1.0879229238538446
        }
      ]
    },
    {
      "index": 36,
      "workload": "history/hash",
      "description": "Native hash",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 96773000,
          "blood_p50_ns": 98028083,
          "sd_p95_ns": 98023917,
          "blood_p95_ns": 101802250,
          "ratio": 1.0129693509553284,
          "lo": 1.00328343559188,
          "hi": 1.020082405276528,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9994764448761535,
          "aa_lo": 0.989614391567119,
          "aa_hi": 1.0081943809958884
        },
        {
          "window": 2,
          "sd_p50_ns": 97721458,
          "blood_p50_ns": 99215083,
          "sd_p95_ns": 98702083,
          "blood_p95_ns": 100919916,
          "ratio": 1.015284514072641,
          "lo": 1.0086215596503945,
          "hi": 1.0238419315152758,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 1.001459075651532,
          "aa_lo": 0.9910543239269539,
          "aa_hi": 1.0113377319925618
        }
      ]
    },
    {
      "index": 37,
      "workload": "history/ml",
      "description": "Floating-point kernel",
      "pairs": 62,
      "expected": 62,
      "status": "Superdeep",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 23412125,
          "blood_p50_ns": 49289875,
          "sd_p95_ns": 23945041,
          "blood_p95_ns": 50180625,
          "ratio": 2.1053140199789637,
          "lo": 2.0820340826686006,
          "hi": 2.128696395132065,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9998434144700663,
          "aa_lo": 0.9889648190136763,
          "aa_hi": 1.0098464961514673
        },
        {
          "window": 2,
          "sd_p50_ns": 23540958,
          "blood_p50_ns": 49408292,
          "sd_p95_ns": 24015417,
          "blood_p95_ns": 50107125,
          "ratio": 2.098822486323624,
          "lo": 2.088708569858517,
          "hi": 2.1184785133239905,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9998053180333613,
          "aa_lo": 0.9923196944444409,
          "aa_hi": 1.0124432583582748
        }
      ]
    },
    {
      "index": 38,
      "workload": "history/particles-node",
      "description": "Particles \u00b7 Node",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 1279916,
          "blood_p50_ns": 1182666,
          "sd_p95_ns": 1367125,
          "blood_p95_ns": 1254833,
          "ratio": 0.9240184512108607,
          "lo": 0.896465125353624,
          "hi": 0.9678690512276448,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 0.9696597276696283,
          "aa_lo": 0.9405786936167535,
          "aa_hi": 1.0369942159274297
        },
        {
          "window": 2,
          "sd_p50_ns": 1313250,
          "blood_p50_ns": 1215166,
          "sd_p95_ns": 1353916,
          "blood_p95_ns": 1281125,
          "ratio": 0.9253120121835142,
          "lo": 0.8956041519485961,
          "hi": 0.9621916264090177,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0044736341138396,
          "aa_lo": 0.9785372106281438,
          "aa_hi": 1.0565224542459708
        }
      ]
    },
    {
      "index": 39,
      "workload": "history/compute-node",
      "description": "Compute \u00b7 Node",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 611459,
          "blood_p50_ns": 589458,
          "sd_p95_ns": 693625,
          "blood_p95_ns": 641750,
          "ratio": 0.9640188467256186,
          "lo": 0.9199419142918743,
          "hi": 1.0060161781253423,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 0.9768978786803367,
          "aa_lo": 0.9392712873053496,
          "aa_hi": 1.0167805283960891
        },
        {
          "window": 2,
          "sd_p50_ns": 654459,
          "blood_p50_ns": 625792,
          "sd_p95_ns": 686500,
          "blood_p95_ns": 656291,
          "ratio": 0.956197408852197,
          "lo": 0.9364050445015053,
          "hi": 1.0063395547094183,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9857378384283813,
          "aa_lo": 0.9421405613115225,
          "aa_hi": 1.0491392971768179
        }
      ]
    },
    {
      "index": 40,
      "workload": "history/particles-bun",
      "description": "Particles \u00b7 Bun",
      "pairs": 62,
      "expected": 62,
      "status": "Blood",
      "tail_warning": true,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 1201041,
          "blood_p50_ns": 1105625,
          "sd_p95_ns": 1228541,
          "blood_p95_ns": 1147083,
          "ratio": 0.9205555846969421,
          "lo": 0.911551842204256,
          "hi": 0.9388766758625751,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0070780264786965,
          "aa_lo": 0.994107931382709,
          "aa_hi": 1.0196179641934804
        },
        {
          "window": 2,
          "sd_p50_ns": 1216958,
          "blood_p50_ns": 1118583,
          "sd_p95_ns": 1267500,
          "blood_p95_ns": 1152459,
          "ratio": 0.9191631921561796,
          "lo": 0.9010238550578762,
          "hi": 0.9355486918724943,
          "tail_warning": true,
          "noisy": false,
          "aa_ratio": 1.0081826981703559,
          "aa_lo": 0.9855734272773025,
          "aa_hi": 1.0200968461219984
        }
      ]
    },
    {
      "index": 41,
      "workload": "history/compute-bun",
      "description": "Compute \u00b7 Bun",
      "pairs": 62,
      "expected": 62,
      "status": "inconclusive",
      "tail_warning": false,
      "reason": "",
      "windows": [
        {
          "window": 1,
          "sd_p50_ns": 782417,
          "blood_p50_ns": 872458,
          "sd_p95_ns": 860417,
          "blood_p95_ns": 1047875,
          "ratio": 1.1150805772369465,
          "lo": 1.0370022201078337,
          "hi": 1.3118011114236166,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9839165048816679,
          "aa_lo": 0.9181745473810761,
          "aa_hi": 1.053169291991378
        },
        {
          "window": 2,
          "sd_p50_ns": 852000,
          "blood_p50_ns": 906959,
          "sd_p95_ns": 916250,
          "blood_p95_ns": 1054125,
          "ratio": 1.064505868544601,
          "lo": 1.0222511737089202,
          "hi": 1.1791694454173403,
          "tail_warning": false,
          "noisy": false,
          "aa_ratio": 0.9622946009389671,
          "aa_lo": 0.9292651108856356,
          "aa_hi": 1.0395395038714332
        }
      ]
    }
  ]
}
;
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const milliseconds = ns => (ns / 1e6).toFixed(3);
  const choose = (key, value) => all("[" + key + "]").forEach(b =>
    b.setAttribute("aria-pressed", String(b.getAttribute(key) === value)));
  const bind = (key, handle) => all("[" + key + "]").forEach(b =>
    b.addEventListener("click", () => handle(b.getAttribute(key))));
  const tasks = new Map(study.rows.map(r => [r.workload, r]));

  if ($("#bench")) {
    let selection = "broad/warm", run = 0;
    function plot() {
      const r = tasks.get(selection), w = r.windows[run];
      const a = w.sd_p50_ns, b = w.blood_p50_ns, longest = Math.max(a, b);
      const leader = a < b ? "Superdeep" : "Blood";
      $("#who").textContent = (leader === "Superdeep" ? "Blood" : "Superdeep") + " took";
      $("#bigRatio").textContent = (longest / Math.min(a, b)).toFixed(2) + "×";
      $("#ratioNote").textContent = "as long in run " + (run + 1) + ". " +
        (r.status === leader ? leader + " leads across both runs." : "The two runs are inconclusive.");
      $("#jobname").textContent = r.description;
      $("#jobmeta").textContent = r.pairs / 2 + " pairs";
      $("#sdtime").textContent = milliseconds(a) + " ms";
      $("#bltime").textContent = milliseconds(b) + " ms";
      $("#sdfill").style.transform = "scaleX(" + a / longest + ")";
      $("#blfill").style.transform = "scaleX(" + b / longest + ")";
      choose("data-pick", selection);
      choose("data-run", String(run));
    }
    bind("data-pick", value => { selection = value; plot(); });
    bind("data-run", value => { run = Number(value); plot(); });
    plot();
    $("#bench").classList.add("ready");
    return;
  }

  const entries = all("#rows .timing"), spokes = all("#spokes g");
  const metric = $("#metric"), run = $("#window"), query = $(".search"), tails = $("#tails");
  let family = "All", score = "";
  function render() {
    const term = query.value.toLowerCase().trim();
    let count = 0;
    choose("data-score", score);
    choose("data-group", family);
    entries.forEach((row, i) => {
      const r = tasks.get(row.dataset.task);
      const search = [r.description, r.workload, row.dataset.family, r.status].join(" ").toLowerCase();
      const show = (!score || row.dataset.verdict === score) &&
        (family === "All" || row.dataset.family === family) &&
        (!tails.checked || r.tail_warning) && search.includes(term);
      row.hidden = !show;
      spokes[i].classList.toggle("muted", !show);
      if (!show) return;
      count++;
      const w = r.windows[Number(run.value)];
      const ms = ["sd", "blood"].map(name => w[name + "_" + metric.value + "_ns"]);
      all(".timeval", row).forEach((slot, j) => {
        $(".value", slot).textContent = milliseconds(ms[j]);
        $("rect", slot).setAttribute("width", Math.round(ms[j] / Math.max(...ms) * 10000));
      });
    });
    $("#lens-total").textContent = count;
    $("#lens-caption").textContent = count === entries.length ? "workloads" : "of " + entries.length;
    $("#amount").textContent = count + " of " + entries.length + " workloads";
    $(".empty").hidden = count !== 0;
    $(".tablehead").hidden = count === 0;
  }
  bind("data-score", value => { score = score === value ? "" : value; render(); });
  bind("data-group", value => { family = value; render(); });
  query.addEventListener("input", render);
  [metric,run,tails].forEach(control => control.addEventListener("change", render));
  $("#reset").addEventListener("click", () => {
    family = "All"; score = ""; query.value = ""; tails.checked = false;
    metric.value = "p50"; run.value = "0";
    entries.forEach(row => { row.open = false; });
    render();
  });
  function openTarget() {
    if (location.hash === "#blood" || location.hash === "#superdeep") {
      $("#reset").click();
      score = location.hash === "#blood" ? "slower" : "faster";
      render();
      $("#comparison").scrollIntoView({block:"start"});
      return;
    }
    const row = entries.find(el => "#" + el.id === location.hash);
    if (!row) return;
    if (row.hidden) $("#reset").click();
    row.open = true;
    row.scrollIntoView({block:"start"});
  }
  all(".tradeoffs a").forEach(a => a.addEventListener("click", e => {
    if (a.hash === location.hash) { e.preventDefault(); openTarget(); }
  }));
  window.addEventListener("hashchange", openTarget);
  $(".mac-report").classList.add("ready");
  render();
  openTarget();
})();
