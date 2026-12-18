System.register("chunks:///_virtual/ads.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts'], function (exports) {
  var _asyncToGenerator, _regeneratorRuntime, cclegacy, AD_FAIL_DISABLE_COUNT;
  return {
    setters: [function (module) {
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      AD_FAIL_DISABLE_COUNT = module.AD_FAIL_DISABLE_COUNT;
    }],
    execute: function () {
      exports({
        canShow: _canShow,
        findSlot: findSlot
      });
      cclegacy._RF.push({}, "96416Ir8VFDboj9qQvwBrIe", "ads", undefined);
      function findSlot(config, slotId) {
        return config.slots.find(function (slot) {
          return slot.id === slotId;
        });
      }

      /** §6.2 canShow 伪代码的落实现。 */
      function _canShow(config, save, slotId, ctx, now) {
        var _daily$adCounts$slotI, _daily$adFailCounts$s, _daily$adCooldownAt$s;
        var slot = findSlot(config, slotId);
        if (!slot) return {
          ok: false,
          reason: 'NOT_CONFIGURED'
        };
        var daily = save.daily;
        // 体力位可以豁免全局配额：额度用尽时玩家至少还能看广告续命（§6.1 / R-6.7）
        if (!slot.bypassGlobalLimit && daily.adTotal >= config.globalDailyLimit) {
          return {
            ok: false,
            reason: 'GLOBAL_LIMIT'
          };
        }
        // dailyLimit = 0 表示不限次数
        if (slot.dailyLimit > 0 && ((_daily$adCounts$slotI = daily.adCounts[slotId]) != null ? _daily$adCounts$slotI : 0) >= slot.dailyLimit) {
          return {
            ok: false,
            reason: 'DAILY_LIMIT'
          };
        }
        if (((_daily$adFailCounts$s = daily.adFailCounts[slotId]) != null ? _daily$adFailCounts$s : 0) >= AD_FAIL_DISABLE_COUNT) return {
          ok: false,
          reason: 'DISABLED_TODAY'
        };
        if (now < ((_daily$adCooldownAt$s = daily.adCooldownAt[slotId]) != null ? _daily$adCooldownAt$s : 0)) return {
          ok: false,
          reason: 'COOLDOWN'
        };
        if (slotId === 'AD01' && ctx.stamina >= 5) return {
          ok: false,
          reason: 'STAMINA_FULL'
        };
        if (slotId === 'AD05') {
          var _slot$reward$target;
          var target = (_slot$reward$target = slot.reward.target) != null ? _slot$reward$target : ctx.targetSkinId;
          if (target && ctx.unlockedSkins.has(target)) return {
            ok: false,
            reason: 'ALREADY_UNLOCKED'
          };
        }
        if (slotId === 'AD06' && !(ctx.mode === 'challenge' && ctx.remainingMs <= 10000)) {
          return {
            ok: false,
            reason: 'NOT_ELIGIBLE'
          };
        }
        if (!ctx.isReady(slotId)) return {
          ok: false,
          reason: 'NO_FILL'
        };
        return {
          ok: true
        };
      }
      var AdService = exports('AdService', /*#__PURE__*/function () {
        function AdService(options) {
          this.config = void 0;
          this.getSave = void 0;
          this.clock = void 0;
          this.ads = void 0;
          this.configuredSlots = void 0;
          this.hooks = void 0;
          this.telemetry = void 0;
          this.onPersist = void 0;
          /** 幂等键常驻内存（重复回调只会发生在同一会话内，§13.11）。 */
          this.rewardedSessions = new Set();
          this.config = options.config;
          this.getSave = options.getSave;
          this.clock = options.clock;
          this.ads = options.ads;
          this.configuredSlots = options.configuredSlots;
          this.hooks = options.hooks;
          this.telemetry = options.telemetry;
          this.onPersist = options.onPersist;
        }
        var _proto = AdService.prototype;
        _proto.isConfigured = function isConfigured(slotId) {
          return this.configuredSlots.has(slotId) && findSlot(this.config, slotId) !== undefined;
        };
        _proto.canShow = function canShow(slotId, ctx) {
          if (!this.isConfigured(slotId)) return {
            ok: false,
            reason: 'NOT_CONFIGURED'
          };
          return _canShow(this.config, this.getSave(), slotId, ctx, this.clock.now());
        }

        /** 播放一次激励视频；只有 completed === true 才发奖，且发奖幂等。 */;
        _proto.play = /*#__PURE__*/
        function () {
          var _play = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(slotId, ctx) {
            var _this$telemetry, _this$telemetry2, _this$telemetry4;
            var decision, slot, result, message, _this$telemetry3, rewarded;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  decision = this.canShow(slotId, ctx);
                  if (decision.ok) {
                    _context.next = 3;
                    break;
                  }
                  return _context.abrupt("return", {
                    shown: false,
                    rewarded: false,
                    reason: decision.reason
                  });
                case 3:
                  slot = findSlot(this.config, slotId);
                  if (slot) {
                    _context.next = 6;
                    break;
                  }
                  return _context.abrupt("return", {
                    shown: false,
                    rewarded: false,
                    reason: 'NOT_CONFIGURED'
                  });
                case 6:
                  (_this$telemetry = this.telemetry) == null || _this$telemetry.track('ad_request', {
                    slotId: slotId,
                    type: slot.type
                  });
                  this.ads.preload(slotId);
                  _context.prev = 8;
                  _context.next = 11;
                  return this.ads.showRewarded(slotId);
                case 11:
                  result = _context.sent;
                  _context.next = 19;
                  break;
                case 14:
                  _context.prev = 14;
                  _context.t0 = _context["catch"](8);
                  message = _context.t0 instanceof Error ? _context.t0.message : String(_context.t0);
                  this.handleError(slotId, message);
                  return _context.abrupt("return", {
                    shown: false,
                    rewarded: false,
                    reason: message
                  });
                case 19:
                  if (!result.error) {
                    _context.next = 22;
                    break;
                  }
                  this.handleError(slotId, result.error);
                  return _context.abrupt("return", {
                    shown: false,
                    rewarded: false,
                    reason: result.error
                  });
                case 22:
                  (_this$telemetry2 = this.telemetry) == null || _this$telemetry2.track('ad_show', {
                    slotId: slotId,
                    type: slot.type,
                    adSessionId: result.adSessionId
                  });
                  if (result.completed) {
                    _context.next = 26;
                    break;
                  }
                  (_this$telemetry3 = this.telemetry) == null || _this$telemetry3.track('ad_close', {
                    slotId: slotId,
                    completed: false,
                    rewarded: false,
                    adSessionId: result.adSessionId
                  });
                  return _context.abrupt("return", {
                    shown: true,
                    rewarded: false,
                    reason: 'NOT_COMPLETED'
                  });
                case 26:
                  rewarded = this.onRewardedComplete(slotId, result.adSessionId, ctx);
                  (_this$telemetry4 = this.telemetry) == null || _this$telemetry4.track('ad_close', {
                    slotId: slotId,
                    completed: true,
                    rewarded: rewarded,
                    adSessionId: result.adSessionId
                  });
                  return _context.abrupt("return", {
                    shown: true,
                    rewarded: rewarded
                  });
                case 29:
                case "end":
                  return _context.stop();
              }
            }, _callee, this, [[8, 14]]);
          }));
          function play(_x, _x2) {
            return _play.apply(this, arguments);
          }
          return play;
        }() /** 平台回调：同一 adSessionId 只发一次奖励。 */;
        _proto.onRewardedComplete = function onRewardedComplete(slotId, adSessionId, ctx) {
          var _save$daily$adCounts$, _this$onPersist;
          if (this.rewardedSessions.has(adSessionId)) return false;
          this.rewardedSessions.add(adSessionId);
          var slot = findSlot(this.config, slotId);
          if (!slot) return false;
          var save = this.getSave();
          this.applyReward(slot, ctx);
          save.daily.adCounts[slotId] = ((_save$daily$adCounts$ = save.daily.adCounts[slotId]) != null ? _save$daily$adCounts$ : 0) + 1;
          save.daily.adTotal += 1;
          save.daily.adCooldownAt[slotId] = this.clock.now() + slot.cooldownSec * 1000;
          (_this$onPersist = this.onPersist) == null || _this$onPersist.call(this);
          return true;
        }

        /** 插屏（AD07 仅 FULL）：只计曝光，无奖励。 */;
        _proto.onInterstitialShown = function onInterstitialShown(slotId) {
          var _save$daily$adCounts$2, _this$onPersist2;
          var save = this.getSave();
          save.daily.adCounts[slotId] = ((_save$daily$adCounts$2 = save.daily.adCounts[slotId]) != null ? _save$daily$adCounts$2 : 0) + 1;
          save.daily.adTotal += 1;
          (_this$onPersist2 = this.onPersist) == null || _this$onPersist2.call(this);
        };
        _proto.applyReward = function applyReward(slot, ctx) {
          switch (slot.reward.kind) {
            case 'stamina':
              this.hooks.grantStamina(slot.reward.amount);
              break;
            case 'hint':
              this.hooks.grantHint(slot.reward.amount);
              break;
            case 'undo':
              this.hooks.grantUndo(slot.reward.amount);
              break;
            case 'unlock':
              {
                var _slot$reward$target2;
                var target = (_slot$reward$target2 = slot.reward.target) != null ? _slot$reward$target2 : ctx.targetSkinId;
                if (target) this.hooks.unlockSkin(target);
                break;
              }
            case 'double':
              this.hooks.doubleLeaves();
              break;
            case 'time':
              this.hooks.addTime(slot.reward.amount);
              break;
          }
        };
        _proto.handleError = function handleError(slotId, error) {
          var _save$daily$adFailCou, _this$telemetry5, _this$onPersist3;
          var save = this.getSave();
          save.daily.adFailCounts[slotId] = ((_save$daily$adFailCou = save.daily.adFailCounts[slotId]) != null ? _save$daily$adFailCou : 0) + 1;
          (_this$telemetry5 = this.telemetry) == null || _this$telemetry5.track('ad_fail', {
            slotId: slotId,
            errorCode: error
          });
          (_this$onPersist3 = this.onPersist) == null || _this$onPersist3.call(this);
        };
        return AdService;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/animalArt.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boardMath.ts', './config.ts', './CatRenderer.ts', './loadLoaf.ts', './bundled.generated.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, _asyncToGenerator, _regeneratorRuntime, cclegacy, SpriteFrame, Rect, Size, resources, Texture2D, ImageAsset, bboxOf, SHAPE_BY_ID, CatRenderer, bakedCats, loadLoaf, ANIMALS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
      SpriteFrame = module.SpriteFrame;
      Rect = module.Rect;
      Size = module.Size;
      resources = module.resources;
      Texture2D = module.Texture2D;
      ImageAsset = module.ImageAsset;
    }, function (module) {
      bboxOf = module.bboxOf;
    }, function (module) {
      SHAPE_BY_ID = module.SHAPE_BY_ID;
    }, function (module) {
      CatRenderer = module.CatRenderer;
    }, function (module) {
      bakedCats = module.bakedCats;
      loadLoaf = module.loadLoaf;
    }, function (module) {
      ANIMALS = module.ANIMALS;
    }],
    execute: function () {
      exports({
        animalArtFrame: animalArtFrame,
        animalArtLoaded: animalArtLoaded,
        artMetaOf: artMetaOf,
        galleryAnimals: galleryAnimals,
        loadAnimalArt: loadAnimalArt,
        loafFramesFor: loafFramesFor,
        releaseAnimalArt: releaseAnimalArt,
        showCatModels: showCatModels,
        useCatModels: useCatModels
      });
      cclegacy._RF.push({}, "3397cQROVRBs7rNjpE2sbiW", "animalArt", undefined);
      var animals = new Map();
      for (var _iterator = _createForOfIteratorHelperLoose(ANIMALS), _step; !(_step = _iterator()).done;) {
        var animal = _step.value;
        var shape = SHAPE_BY_ID.get(animal.shapeId);
        if (!shape) continue;
        var _bboxOf = bboxOf(shape.cells),
          width = _bboxOf.width,
          height = _bboxOf.height;
        animals.set(animal.id, {
          cols: width,
          rows: height
        });
      }
      var frames = new Map();
      var animations = new Map();
      var atlases = new Map();
      function loafFramesFor(frame) {
        for (var _iterator2 = _createForOfIteratorHelperLoose(animations.values()), _step2; !(_step2 = _iterator2()).done;) {
          var poses = _step2.value;
          if (poses[0] === frame) return poses;
        }
      }
      function prepareLoaf(_x, _x2) {
        return _prepareLoaf.apply(this, arguments);
      }
      function _prepareLoaf() {
        _prepareLoaf = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(id, current) {
          var atlas, texture, poses, i, frame;
          return _regeneratorRuntime().wrap(function _callee$(_context) {
            while (1) switch (_context.prev = _context.next) {
              case 0:
                if (!animations.has(id)) {
                  _context.next = 2;
                  break;
                }
                return _context.abrupt("return");
              case 2:
                atlas = atlases.get(id);
                if (!atlas) {
                  atlas = new Promise(function (resolve) {
                    resources.load("art/" + id.toLowerCase() + "-life/texture", Texture2D, function (error, texture) {
                      if (error) console.warn(id, 'animation unavailable', error);
                      resolve(error ? null : texture);
                    });
                  });
                  atlases.set(id, atlas);
                }
                _context.next = 6;
                return atlas;
              case 6:
                texture = _context.sent;
                if (!(current !== generation || animations.has(id))) {
                  _context.next = 9;
                  break;
                }
                return _context.abrupt("return");
              case 9:
                if (texture) {
                  _context.next = 13;
                  break;
                }
                _context.next = 12;
                return loadLoaf(id);
              case 12:
                return _context.abrupt("return");
              case 13:
                poses = [];
                for (i = 0; i < 64; i++) {
                  frame = new SpriteFrame();
                  frame.reset({
                    texture: texture,
                    rect: new Rect(i % 8 * 256, (i >> 3) * 256, 256, 256),
                    originalSize: new Size(256, 256)
                  });
                  poses.push(frame);
                }
                animations.set(id, poses);
              case 16:
              case "end":
                return _context.stop();
            }
          }, _callee);
        }));
        return _prepareLoaf.apply(this, arguments);
      }
      var cats;

      // The two modes share save IDs, but the original species names describe only the 2D art.
      var catNames = {
        A01: '举爪橘猫',
        A04: '奶油虎斑',
        A06: '蓝白猫',
        A07: '重点色猫',
        A08: '三花猫',
        A09: '银虎斑',
        A10: '丁香灰猫',
        A11: '橘虎斑',
        A12: '奶牛猫',
        A14: '飞扑橘猫',
        A15: '灰白猫',
        A16: '花斑猫',
        A17: '伸懒腰猫',
        A18: '奶茶猫',
        A19: '蓝灰猫',
        A20: '蜜桃橘猫'
      };
      var catGallery = ANIMALS.map(function (a) {
        var _catNames$a$id;
        return _extends({}, a, {
          name: (_catNames$a$id = catNames[a.id]) != null ? _catNames$a$id : a.name
        });
      });
      function galleryAnimals() {
        return cats ? catGallery : ANIMALS;
      }
      function useCatModels() {
        var _cats;
        (_cats = cats) != null ? _cats : cats = new CatRenderer();
      }
      function showCatModels(ids) {
        var _cats2;
        (_cats2 = cats) == null || _cats2.showOnly(ids);
      }
      function artMetaOf(animalId) {
        return animals.get(animalId);
      }

      /** 已加载的贴图；未加载/加载失败返回 null（调用方回退 emoji）。 */
      function animalArtFrame(animalId) {
        var _frames$get;
        return (_frames$get = frames.get(animalId)) != null ? _frames$get : null;
      }
      function animalArtLoaded() {
        return Array.from(animals.keys()).filter(function (id) {
          return frames.has(id);
        }).length;
      }
      function artPath(id) {
        return animals.has(id) || id === 'friends' || id === 'garden' ? "art/meadow/" + id : undefined;
      }
      var pending = new Map();
      var generation = 0;

      /** 同一张图只发一个请求。失败后保留回退图，下一次进关允许重试。 */
      function requestFrame(id) {
        var _cats3, _animations$get, _cats4;
        var live = (_cats3 = cats) == null ? void 0 : _cats3.liveFrame(id);
        var previous = frames.get(id);
        if (previous && (!live || previous === live)) return Promise.resolve(false);
        if (live) {
          if (previous && !animations.has(id)) previous.destroy();
          frames.set(id, live);
          return Promise.resolve(true);
        }
        var model = ((_animations$get = animations.get(id)) == null ? void 0 : _animations$get[0]) || ((_cats4 = cats) == null ? void 0 : _cats4.frame(id, animals.get(id)));
        if (model) {
          frames.set(id, model);
          return Promise.resolve(true);
        }
        var existing = pending.get(id);
        if (existing) return existing;
        var path = artPath(id);
        if (!path) return Promise.resolve(false);
        var current = generation;
        var task = new Promise(function (resolve) {
          resources.load(path, ImageAsset, function (err, image) {
            if (current !== generation) return resolve(false);
            if (err || !image) {
              console.warn('[animalArt] 加载失败', id, err);
              return resolve(false);
            }
            try {
              frames.set(id, SpriteFrame.createWithImage(image));
              resolve(true);
            } catch (error) {
              console.warn('[animalArt] 创建贴图失败', id, error);
              resolve(false);
            }
          });
        })["catch"](function (err) {
          console.warn('[animalArt] 请求失败', id, err);
          return false;
        })["finally"](function () {
          if (current === generation) pending["delete"](id);
        });
        pending.set(id, task);
        return task;
      }
      function loadAnimalArt(_x3) {
        return _loadAnimalArt.apply(this, arguments);
      }

      /** 资源缓存以游戏场景为界，丢弃仍在路上的旧场景回调。 */
      function _loadAnimalArt() {
        _loadAnimalArt = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3(ids) {
          var current, renderer, tasks, results;
          return _regeneratorRuntime().wrap(function _callee3$(_context3) {
            while (1) switch (_context3.prev = _context3.next) {
              case 0:
                if (!cats) {
                  _context3.next = 9;
                  break;
                }
                current = generation;
                renderer = cats;
                tasks = Array.from(new Set(ids)).map( /*#__PURE__*/_asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(id) {
                  var meta, live;
                  return _regeneratorRuntime().wrap(function _callee2$(_context2) {
                    while (1) switch (_context2.prev = _context2.next) {
                      case 0:
                        meta = animals.get(id);
                        if (meta) {
                          _context2.next = 3;
                          break;
                        }
                        return _context2.abrupt("return");
                      case 3:
                        _context2.next = 5;
                        return renderer.prepare(id, meta);
                      case 5:
                        live = _context2.sent;
                        if (!(!live && current === generation && bakedCats.includes(id))) {
                          _context2.next = 9;
                          break;
                        }
                        _context2.next = 9;
                        return prepareLoaf(id, current);
                      case 9:
                      case "end":
                        return _context2.stop();
                    }
                  }, _callee2);
                })));
                if (ids.includes('friends')) tasks.push(loadLoaf());
                _context3.next = 7;
                return Promise.all(tasks);
              case 7:
                if (!(generation !== current)) {
                  _context3.next = 9;
                  break;
                }
                return _context3.abrupt("return", false);
              case 9:
                _context3.next = 11;
                return Promise.all(ids.map(requestFrame));
              case 11:
                results = _context3.sent;
                return _context3.abrupt("return", results.some(Boolean));
              case 13:
              case "end":
                return _context3.stop();
            }
          }, _callee3);
        }));
        return _loadAnimalArt.apply(this, arguments);
      }
      function releaseAnimalArt() {
        var _cats5;
        generation++;
        atlases.clear();
        for (var _iterator3 = _createForOfIteratorHelperLoose(animations), _step3; !(_step3 = _iterator3()).done;) {
          var _step3$value = _step3.value,
            id = _step3$value[0],
            poses = _step3$value[1];
          for (var _iterator5 = _createForOfIteratorHelperLoose(poses), _step5; !(_step5 = _iterator5()).done;) {
            var frame = _step5.value;
            if (frame !== frames.get(id)) frame.destroy();
          }
        }
        animations.clear();
        pending.clear();
        for (var _iterator4 = _createForOfIteratorHelperLoose(frames.values()), _step4; !(_step4 = _iterator4()).done;) {
          var _frame = _step4.value;
          _frame.destroy();
        }
        frames.clear();
        (_cats5 = cats) == null || _cats5.destroy();
        cats = undefined;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/artSprites.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './nodes.ts', './animalArt.ts', './loafMotion.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Node, UITransform, Sprite, UIOpacity, ROTATE_MS, newLayer, loafFramesFor, loafPose;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      UITransform = module.UITransform;
      Sprite = module.Sprite;
      UIOpacity = module.UIOpacity;
    }, function (module) {
      ROTATE_MS = module.ROTATE_MS;
    }, function (module) {
      newLayer = module.newLayer;
    }, function (module) {
      loafFramesFor = module.loafFramesFor;
    }, function (module) {
      loafPose = module.loafPose;
    }],
    execute: function () {
      cclegacy._RF.push({}, "1a3429NgEBHSZtWJ1rXpLGL", "artSprites", undefined);
      var ArtSpriteLayer = exports('ArtSpriteLayer', /*#__PURE__*/function () {
        function ArtSpriteLayer(parent, name, visibleWidth, visibleHeight) {
          this.node = void 0;
          this.visibleHeight = void 0;
          this.entries = new Map();
          this.moving = new Set();
          this.used = new Set();
          this.visibleHeight = visibleHeight;
          this.node = newLayer(name, parent, visibleWidth, visibleHeight);
        }

        /** 每帧渲染前调用，标记本轮使用到的 key。 */
        var _proto = ArtSpriteLayer.prototype;
        _proto.begin = function begin() {
          this.used.clear();
        }

        /**
         * 放置/更新一个动物贴图。
         * @param centerX 旋转后包围盒中心的 x（设计稿坐标）
         * @param centerY 旋转后包围盒中心的 y（设计稿坐标）
         * @param baseWidth 未旋转包围盒宽（设计稿像素）
         * @param baseHeight 未旋转包围盒高（设计稿像素）
         * @param rotation 模型朝向 0..3（顺时针次数）
         */;
        _proto.place = function place(key, centerX, centerY, baseWidth, baseHeight, rotation, frame, opacity, bounce) {
          var _entry;
          if (opacity === void 0) {
            opacity = 255;
          }
          if (bounce === void 0) {
            bounce = false;
          }
          var entry = this.entries.get(key);
          var appearing = !((_entry = entry) != null && _entry.node.active);
          if (!entry) {
            entry = this.create(key, rotation);
            this.entries.set(key, entry);
          }
          this.used.add(key);
          entry.node.active = true;
          entry.transform.setContentSize(baseWidth, baseHeight);
          entry.node.setPosition(centerX, this.visibleHeight - centerY);
          var poses = loafFramesFor(frame);
          if (poses) {
            if (appearing || !entry.motion || entry.rotation !== rotation) {
              var state = key.startsWith('drag:') ? 'pickup' : bounce || !appearing ? 'land' : 'idle';
              entry.motion = {
                frames: poses,
                state: state,
                start: Date.now()
              };
              entry.sprite.spriteFrame = poses[loafPose(state, 0)];
              this.moving.add(entry);
            }
          } else {
            entry.motion = undefined;
            if (entry.sprite.spriteFrame !== frame) entry.sprite.spriteFrame = frame;
          }
          if (entry.opacity.opacity !== opacity) entry.opacity.opacity = opacity;
          if (appearing) {
            entry.rotation = rotation;
            entry.angle = entry.from = entry.to = entry.node.angle = -90 * rotation;
            entry.node.setScale(1, 1, 1);
            entry.landedAt = bounce ? Date.now() : 0;
            if (bounce) this.moving.add(entry);
          } else if (entry.rotation !== rotation) {
            var steps = (rotation - entry.rotation + 4) % 4;
            entry.from = entry.angle;
            entry.to -= 90 * (steps === 3 ? -1 : steps);
            entry.startedAt = Date.now();
            entry.rotation = rotation;
            this.moving.add(entry);
          }
        }

        /** 每帧渲染后调用，隐藏本轮没用到的节点。 */;
        _proto.end = function end() {
          for (var _iterator = _createForOfIteratorHelperLoose(this.entries), _step; !(_step = _iterator()).done;) {
            var _step$value = _step.value,
              key = _step$value[0],
              entry = _step$value[1];
            if (!this.used.has(key)) {
              entry.node.active = false;
              entry.motion = undefined;
              this.moving["delete"](entry);
            }
          }
        };
        _proto.create = function create(key, rotation) {
          var node = new Node("animal-" + key);
          var transform = node.addComponent(UITransform);
          transform.setAnchorPoint(0.5, 0.5);
          transform.setContentSize(10, 10);
          this.node.addChild(node);
          var sprite = node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.trim = false;
          var opacity = node.addComponent(UIOpacity);
          var angle = -90 * rotation;
          node.angle = angle;
          return {
            node: node,
            transform: transform,
            sprite: sprite,
            opacity: opacity,
            rotation: rotation,
            angle: angle,
            from: angle,
            to: angle,
            startedAt: 0,
            landedAt: 0
          };
        }

        /** 棋盘状态没有变化时，仍要继续播放旋转和落位动画。 */;
        _proto.tick = function tick() {
          if (!this.moving.size) return;
          var now = Date.now();
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.moving), _step2; !(_step2 = _iterator2()).done;) {
            var entry = _step2.value;
            if (entry.motion) {
              var _entry$motion = entry.motion,
                frames = _entry$motion.frames,
                state = _entry$motion.state,
                start = _entry$motion.start;
              var frame = frames[loafPose(state, now - start)];
              if (entry.sprite.spriteFrame !== frame) entry.sprite.spriteFrame = frame;
            }
            if (entry.from !== entry.to) {
              var t = Math.min(1, (now - entry.startedAt) / ROTATE_MS);
              entry.angle = entry.to + (entry.from - entry.to) * Math.pow(1 - t, 2);
              entry.node.angle = entry.angle;
              if (t === 1) entry.from = entry.to;
            }
            if (entry.landedAt) {
              var _t = Math.min(1, (now - entry.landedAt) / 240);
              var size = 1 + 0.09 * Math.sin(_t * Math.PI * 2) * (1 - _t);
              entry.node.setScale(size, size, 1);
              if (_t === 1) entry.landedAt = 0;
            }
            if (!entry.motion && entry.from === entry.to && !entry.landedAt) this.moving["delete"](entry);
          }
        };
        return ArtSpriteLayer;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/board.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './shape.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, shapeCells;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      shapeCells = module.shapeCells;
    }],
    execute: function () {
      exports({
        canPlace: canPlace,
        cellAt: cellAt,
        checkInvariant: checkInvariant,
        isOccupied: isOccupied,
        isWin: isWin,
        parseMask: parseMask,
        placeCells: placeCells,
        removeCells: removeCells,
        renderBoard: renderBoard,
        unfilledCells: unfilledCells,
        unplacedCount: unplacedCount
      });
      cclegacy._RF.push({}, "44d84e1UDRAyJEexQvvaLAj", "board", undefined);
      var idx = exports('idx', function idx(x, y, cols) {
        return y * cols + x;
      });

      /** R-2.1 掩码解析：'.' / 'S' 为地形，'#' 为洞。 */
      function parseMask(level) {
        var rows = level.rows,
          cols = level.cols,
          mask = level.mask;
        if (mask.length !== rows) {
          throw new Error("[board] level " + level.id + ": mask \u884C\u6570 " + mask.length + " != rows " + rows);
        }
        var terrain = new Uint8Array(rows * cols);
        var terrainCells = 0;
        for (var y = 0; y < rows; y++) {
          var _mask$y;
          var row = (_mask$y = mask[y]) != null ? _mask$y : '';
          if (row.length !== cols) {
            throw new Error("[board] level " + level.id + ": mask[" + y + "] \u957F\u5EA6 " + row.length + " != cols " + cols);
          }
          for (var x = 0; x < cols; x++) {
            var ch = row[x];
            if (ch === '.' || ch === 'S') {
              terrain[idx(x, y, cols)] = 1;
              terrainCells++;
            } else if (ch !== '#') {
              throw new Error("[board] level " + level.id + ": mask \u975E\u6CD5\u5B57\u7B26 '" + ch + "'");
            }
          }
        }
        return {
          rows: rows,
          cols: cols,
          terrain: terrain,
          occupied: new Uint8Array(rows * cols),
          terrainCells: terrainCells,
          filledCells: 0,
          placedCount: 0
        };
      }
      function cellAt(state, x, y) {
        if (x < 0 || y < 0 || x >= state.cols || y >= state.rows) return false;
        return state.terrain[idx(x, y, state.cols)] === 1;
      }
      function isOccupied(state, x, y) {
        if (x < 0 || y < 0 || x >= state.cols || y >= state.rows) return false;
        return state.occupied[idx(x, y, state.cols)] === 1;
      }

      /** R-2.3 放置判定：越界 / 压洞 / 重叠依次返回错误码。 */
      function canPlace(state, shape, rotation, anchor, movingFrom) {
        if (rotation < 0 || rotation > 3) return 'INVALID_ROTATION';
        var cells = shapeCells(shape, rotation);
        var _loop = function _loop() {
            var _step$value = _step.value,
              x = _step$value[0],
              y = _step$value[1];
            var gx = anchor[0] + x;
            var gy = anchor[1] + y;
            if (gx < 0 || gy < 0 || gx >= state.cols || gy >= state.rows) return {
              v: 'OUT_OF_BOUNDS'
            };
            var i = idx(gx, gy, state.cols);
            if (state.terrain[i] !== 1) return {
              v: 'TERRAIN'
            };
            if (state.occupied[i] === 1) {
              // 棋盘内拖动允许覆盖自身原位置，预览期间不改变任何占用。
              if (!movingFrom || !shapeCells(shape, movingFrom.rotation).some(function (_ref) {
                var ox = _ref[0],
                  oy = _ref[1];
                return movingFrom.anchor[0] + ox === gx && movingFrom.anchor[1] + oy === gy;
              })) return {
                v: 'OCCUPIED'
              };
            }
          },
          _ret;
        for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
          _ret = _loop();
          if (_ret) return _ret.v;
        }
        return null;
      }

      /** 写入占用（调用前必须已通过 canPlace）。 */
      function placeCells(state, shape, rotation, anchor) {
        var cells = shapeCells(shape, rotation);
        for (var _iterator2 = _createForOfIteratorHelperLoose(cells), _step2; !(_step2 = _iterator2()).done;) {
          var _step2$value = _step2.value,
            x = _step2$value[0],
            y = _step2$value[1];
          state.occupied[idx(anchor[0] + x, anchor[1] + y, state.cols)] = 1;
        }
        state.filledCells += cells.length;
        state.placedCount += 1;
      }

      /** 清除占用。 */
      function removeCells(state, shape, rotation, anchor) {
        var cells = shapeCells(shape, rotation);
        for (var _iterator3 = _createForOfIteratorHelperLoose(cells), _step3; !(_step3 = _iterator3()).done;) {
          var _step3$value = _step3.value,
            x = _step3$value[0],
            y = _step3$value[1];
          state.occupied[idx(anchor[0] + x, anchor[1] + y, state.cols)] = 0;
        }
        state.filledCells -= cells.length;
        state.placedCount -= 1;
      }

      /** R-2.4 / E-1：所有实例已放置且所有地形格被填满才判胜。 */
      function isWin(state, level) {
        return state.placedCount === level.animals.length && state.filledCells === state.terrainCells;
      }

      /** E-1：已填满但托盘仍有动物时，未放置实例数。 */
      function unplacedCount(state, level) {
        return Math.max(0, level.animals.length - state.placedCount);
      }
      function unfilledCells(state) {
        return state.terrainCells - state.filledCells;
      }

      /**
       * E-3 不变量：filledCells === Σ(已放置实例格数) 且 placedCount === 已放置实例数。
       * 返回 null 表示不变量成立。
       */
      function checkInvariant(state, placements, shapes) {
        var expected = 0;
        for (var _iterator4 = _createForOfIteratorHelperLoose(placements), _step4; !(_step4 = _iterator4()).done;) {
          var _step4$value = _step4.value,
            uid = _step4$value[0],
            p = _step4$value[1];
          var shape = shapes.get(uid);
          if (!shape) return "missing shape for uid " + uid;
          expected += shape.cellCount;
        }
        if (expected !== state.filledCells) {
          return "filledCells " + state.filledCells + " != \u03A3cells " + expected;
        }
        if (placements.size !== state.placedCount) {
          return "placedCount " + state.placedCount + " != placements " + placements.size;
        }
        return null;
      }

      /** 生成一份地形 ASCII 图，供工具与调试输出。 */
      function renderBoard(state, filled) {
        if (filled === void 0) {
          filled = [];
        }
        var marks = new Set(filled.map(function (_ref2) {
          var x = _ref2[0],
            y = _ref2[1];
          return idx(x, y, state.cols);
        }));
        var lines = [];
        for (var y = 0; y < state.rows; y++) {
          var line = '';
          for (var x = 0; x < state.cols; x++) {
            var i = idx(x, y, state.cols);
            if (state.terrain[i] !== 1) line += '#';else if (state.occupied[i] === 1) line += marks.has(i) ? 'O' : 'x';else line += '.';
          }
          lines.push(line);
        }
        return lines.join('\n');
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/boardMath.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, MAX_CELL_PX, MIN_CELL_PX, SNAP_RATIO;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MAX_CELL_PX = module.MAX_CELL_PX;
      MIN_CELL_PX = module.MIN_CELL_PX;
      SNAP_RATIO = module.SNAP_RATIO;
    }],
    execute: function () {
      exports({
        bboxOf: bboxOf,
        cellSizeOf: cellSizeOf,
        cellToPixel: cellToPixel,
        grabOffset: grabOffset,
        isInsideBoard: isInsideBoard,
        layoutFor: layoutFor,
        pixelToCell: pixelToCell,
        shapePixelRect: shapePixelRect,
        snapAnchor: snapAnchor,
        topLeftGrid: topLeftGrid
      });
      cclegacy._RF.push({}, "04255xkTZNEvICvSaORHRbg", "boardMath", undefined);
      function bboxOf(cells) {
        var width = 0;
        var height = 0;
        for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
          var _step$value = _step.value,
            x = _step$value[0],
            y = _step$value[1];
          width = Math.max(width, x + 1);
          height = Math.max(height, y + 1);
        }
        return {
          width: width,
          height: height
        };
      }
      var clamp = exports('clamp', function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
      });

      /** cellSize = clamp(min(boardW/cols, boardH/rows), 32, 180)（§4.5、§14.1）。 */
      function cellSizeOf(boardW, boardH, rows, cols) {
        return clamp(Math.min(boardW / cols, boardH / rows), MIN_CELL_PX, MAX_CELL_PX);
      }

      /** 棋盘在给定区域内居中的布局。 */
      function layoutFor(areaX, areaY, areaW, areaH, rows, cols) {
        var cellSize = cellSizeOf(areaW, areaH, rows, cols);
        var boardW = cellSize * cols;
        var boardH = cellSize * rows;
        return {
          originX: areaX + (areaW - boardW) / 2,
          originY: areaY + (areaH - boardH) / 2,
          cellSize: cellSize
        };
      }

      /** 格坐标 → 格子左上角像素（相对棋盘区域原点，与 area 同一坐标系）。 */
      function cellToPixel(layout, cell) {
        return {
          x: layout.originX + cell[0] * layout.cellSize,
          y: layout.originY + cell[1] * layout.cellSize
        };
      }

      /** 像素点命中的格坐标（可能越界，调用方自行判断）。 */
      function pixelToCell(layout, px) {
        return [Math.floor((px.x - layout.originX) / layout.cellSize), Math.floor((px.y - layout.originY) / layout.cellSize)];
      }

      /** 拿起时记录：手指相对动物包围盒左上角的像素偏移（不随放大 1.08 变化）。 */
      function grabOffset(fingerPx, animalLeftPx) {
        return {
          x: fingerPx.x - animalLeftPx.x,
          y: fingerPx.y - animalLeftPx.y
        };
      }

      /** 拖拽中：动物包围盒左上角的浮点格坐标。 */
      function topLeftGrid(fingerPx, offset, layout) {
        return {
          x: (fingerPx.x - offset.x - layout.originX) / layout.cellSize,
          y: (fingerPx.y - offset.y - layout.originY) / layout.cellSize
        };
      }
      /** R-5.3 吸附：x、y 两分量各自到最近网格线距离 < 0.4 格才产生落点。 */
      function snapAnchor(f) {
        var rx = Math.round(f.x);
        var ry = Math.round(f.y);
        var snapX = Math.abs(f.x - rx) < SNAP_RATIO;
        var snapY = Math.abs(f.y - ry) < SNAP_RATIO;
        return {
          anchor: snapX && snapY ? [rx, ry] : null,
          fx: f.x,
          fy: f.y
        };
      }

      /** 判断像素点是否落在网格区域内（用于 R-5.6 拖出网格回托盘）。 */
      function isInsideBoard(layout, px, rows, cols) {
        var left = layout.originX;
        var top = layout.originY;
        var right = left + cols * layout.cellSize;
        var bottom = top + rows * layout.cellSize;
        return px.x >= left && px.x < right && px.y >= top && px.y < bottom;
      }

      /** 形状包围盒在指定朝向下的像素矩形（用于拖拽渲染与命中）。 */
      function shapePixelRect(layout, anchor, bbox) {
        var p = cellToPixel(layout, anchor);
        return {
          x: p.x,
          y: p.y,
          width: bbox.width * layout.cellSize,
          height: bbox.height * layout.cellSize
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/BoardView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boardMath.ts', './layout.ts', './nodes.ts', './style.ts', './animalArt.ts', './artSprites.ts', './theme.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, _createClass, cclegacy, layoutFor, bboxOf, cellToPixel, boardRect, newLayer, addGraphics, LabelPool, fillRound, drawPaw, strokeRound, colorOf, bottomLeft, animalArtFrame, artMetaOf, ArtSpriteLayer, withAlpha, mix, UI_COLORS, animalColor;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      layoutFor = module.layoutFor;
      bboxOf = module.bboxOf;
      cellToPixel = module.cellToPixel;
    }, function (module) {
      boardRect = module.boardRect;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      drawPaw = module.drawPaw;
      strokeRound = module.strokeRound;
      colorOf = module.colorOf;
      bottomLeft = module.bottomLeft;
    }, function (module) {
      animalArtFrame = module.animalArtFrame;
      artMetaOf = module.artMetaOf;
    }, function (module) {
      ArtSpriteLayer = module.ArtSpriteLayer;
    }, function (module) {
      withAlpha = module.withAlpha;
      mix = module.mix;
      UI_COLORS = module.UI_COLORS;
      animalColor = module.animalColor;
    }],
    execute: function () {
      exports({
        boardThemeOf: boardThemeOf,
        emojiOf: emojiOf,
        setEmojiResolver: setEmojiResolver
      });
      cclegacy._RF.push({}, "0413adNbPhCHKvRqRaCX8LR", "BoardView", undefined);
      var cellRectOf = function cellRectOf(layout, x, y) {
        return {
          x: layout.originX + x * layout.cellSize,
          y: layout.originY + y * layout.cellSize,
          width: layout.cellSize,
          height: layout.cellSize
        };
      };

      /** 两层分别管理自己的贴图和回退标签，避免拖动时影响已放置动物。 */
      var AnimalLayer = /*#__PURE__*/function () {
        function AnimalLayer(root, name, width, height) {
          this.graphics = void 0;
          this.art = void 0;
          this.labels = void 0;
          var node = newLayer(name, root, width, height);
          this.graphics = addGraphics(node);
          this.art = new ArtSpriteLayer(node, name + 'Art', width, height);
          this.labels = new LabelPool(node, height);
        }
        var _proto = AnimalLayer.prototype;
        _proto.begin = function begin() {
          this.graphics.clear();
          this.art.begin();
        };
        _proto.end = function end(labelCount) {
          this.art.end();
          this.labels.hideFrom(labelCount);
        };
        return AnimalLayer;
      }();
      var BoardView = exports('BoardView', /*#__PURE__*/function () {
        function BoardView(parent, visibleWidth, visibleHeight) {
          this.graphics = void 0;
          this.highlight = void 0;
          this.overlay = void 0;
          this.garden = void 0;
          this.placed = void 0;
          this.hintGhosts = void 0;
          this.dragging = void 0;
          this.visibleHeight = void 0;
          this.layout = {
            originX: 0,
            originY: 0,
            cellSize: 64
          };
          this.previous = null;
          // Session 原地更新 Map，单个 Placement 在移动或旋转时会被替换。
          this.visiblePlacements = new Map();
          this.artDirty = false;
          this.visibleHeight = visibleHeight;
          var root = newLayer('BoardLayer', parent, visibleWidth, visibleHeight);
          this.garden = new ArtSpriteLayer(root, 'Garden', visibleWidth, visibleHeight);
          this.graphics = addGraphics(newLayer('Grid', root, visibleWidth, visibleHeight));
          this.highlight = addGraphics(newLayer('HintFill', root, visibleWidth, visibleHeight));
          this.placed = new AnimalLayer(root, 'Placed', visibleWidth, visibleHeight);
          this.hintGhosts = new AnimalLayer(root, 'HintGhost', visibleWidth, visibleHeight);
          this.dragging = new AnimalLayer(root, 'Drag', visibleWidth, visibleHeight);
          this.overlay = addGraphics(newLayer('BoardOverlay', root, visibleWidth, visibleHeight));
        }
        var _proto2 = BoardView.prototype;
        _proto2.tick = function tick() {
          this.placed.art.tick();
          this.hintGhosts.art.tick();
          this.dragging.art.tick();
        };
        _proto2.invalidateArt = function invalidateArt() {
          this.artDirty = true;
        };
        _proto2.render = function render(input) {
          var _input$hint;
          var prev = this.previous;
          var gridChanged = !prev || prev.level !== input.level || prev.layout.offsetX !== input.layout.offsetX || prev.safeTop !== input.safeTop || prev.palette.board !== input.palette.board || prev.palette.cell !== input.palette.cell || prev.palette.hole !== input.palette.hole;
          if (gridChanged) this.renderGrid(input);
          if (gridChanged || this.artDirty) this.renderGarden(input);
          var placedChanged = gridChanged || this.artDirty || this.placementsChanged(input);
          if (placedChanged) this.renderPlaced(input);
          if (!prev || gridChanged || prev.hint !== input.hint || prev.hintGhosts !== input.hintGhosts || prev.palette.accent !== input.palette.accent || placedChanged || ((_input$hint = input.hint) == null ? void 0 : _input$hint.kind) === 'lift' && placedChanged) {
            this.renderHint(input);
          }
          var a = prev == null ? void 0 : prev.drag;
          var b = input.drag;
          if (a || b) {
            var _a$anchor, _b$anchor, _a$anchor2, _b$anchor2;
            if (!a || !b || gridChanged || this.artDirty || a.uid !== b.uid || a.rotation !== b.rotation || a.valid !== b.valid || a.pixel.x !== b.pixel.x || a.pixel.y !== b.pixel.y || ((_a$anchor = a.anchor) == null ? void 0 : _a$anchor[0]) !== ((_b$anchor = b.anchor) == null ? void 0 : _b$anchor[0]) || ((_a$anchor2 = a.anchor) == null ? void 0 : _a$anchor2[1]) !== ((_b$anchor2 = b.anchor) == null ? void 0 : _b$anchor2[1])) {
              this.renderDrag(input);
            }
          }
          this.previous = input;
          this.artDirty = false;
        };
        _proto2.placementsChanged = function placementsChanged(input) {
          var visible = 0;
          for (var _iterator = _createForOfIteratorHelperLoose(input.placements), _step; !(_step = _iterator()).done;) {
            var _input$drag;
            var _step$value = _step.value,
              _uid = _step$value[0],
              placement = _step$value[1];
            if (((_input$drag = input.drag) == null ? void 0 : _input$drag.uid) === _uid) continue;
            if (this.visiblePlacements.get(_uid) !== placement) return true;
            visible++;
          }
          return visible !== this.visiblePlacements.size;
        };
        _proto2.renderGrid = function renderGrid(input) {
          var g = this.graphics;
          g.clear();
          var area = boardRect(input.layout, input.safeTop);
          this.layout = layoutFor(area.x + 75, area.y + 95, area.width - 150, area.height - 190, input.level.rows, input.level.cols);
          var theme = input.palette;
          var layout = this.layout;
          var cellSize = layout.cellSize;
          var level = input.level;
          var width = level.cols * cellSize;
          var height = level.rows * cellSize;
          var gridRect = {
            x: layout.originX - 8,
            y: layout.originY - 8,
            width: width + 16,
            height: height + 16
          };
          var radius = cellSize * 0.16;
          fillRound(g, _extends({}, gridRect, {
            y: gridRect.y + 7
          }), this.visibleHeight, theme.hole, 180, radius + 10);
          fillRound(g, gridRect, this.visibleHeight, theme.cell, 255, radius + 10);
          var mask = level.mask;
          for (var y = 0; y < level.rows; y++) {
            var _mask$y;
            var row = (_mask$y = mask[y]) != null ? _mask$y : '';
            for (var x = 0; x < level.cols; x++) {
              var rect = cellRectOf(layout, x, y);
              var inset = {
                x: rect.x + 3,
                y: rect.y + 3,
                width: rect.width - 6,
                height: rect.height - 6
              };
              if (row[x] === '#') {
                fillRound(g, inset, this.visibleHeight, theme.hole, 255, radius);
                drawPaw(g, rect.x + cellSize / 2, rect.y + cellSize / 2, this.visibleHeight, cellSize * 0.46, withAlpha(theme.board, 0.48));
              } else {
                fillRound(g, inset, this.visibleHeight, mix(theme.cell, theme.board, 0.23), 255, radius);
                strokeRound(g, inset, this.visibleHeight, '#fffdef', 245, radius, Math.min(5, cellSize * 0.045), 2.5);
              }
            }
          }
        };
        _proto2.renderGarden = function renderGarden(input) {
          var layout = this.layout;
          var width = input.level.cols * layout.cellSize;
          var height = input.level.rows * layout.cellSize;
          var centerX = layout.originX + width / 2;
          var centerY = layout.originY + height / 2;
          var garden = animalArtFrame('garden');
          this.garden.begin();
          if (garden) this.garden.place('garden', centerX, centerY, width + 200, height + 190, 0, garden);
          this.garden.end();
        };
        _proto2.renderHint = function renderHint(input) {
          var _input$hint2, _input$hint3;
          this.highlight.clear();
          this.overlay.clear();
          this.hintGhosts.begin();
          var ghostLabels = 0;
          for (var _iterator2 = _createForOfIteratorHelperLoose(input.hintGhosts), _step2; !(_step2 = _iterator2()).done;) {
            var _placement2 = _step2.value;
            var current = input.placements.get(_placement2.uid);
            if (current && current.rotation === _placement2.rotation && current.anchor[0] === _placement2.anchor[0] && current.anchor[1] === _placement2.anchor[1]) {
              continue;
            }
            ghostLabels += this.drawAnimal(_placement2.uid, _placement2.anchor, _placement2.rotation, input, ghostLabels, 110, false, undefined, this.hintGhosts);
          }
          this.hintGhosts.end(ghostLabels);
          var theme = input.palette;
          var layout = this.layout;
          if (((_input$hint2 = input.hint) == null ? void 0 : _input$hint2.kind) === 'place') {
            for (var _iterator3 = _createForOfIteratorHelperLoose(input.hint.cells), _step3; !(_step3 = _iterator3()).done;) {
              var _step3$value = _step3.value,
                cx = _step3$value[0],
                cy = _step3$value[1];
              this.highlightCell(cellRectOf(layout, input.hint.anchor[0] + cx, input.hint.anchor[1] + cy), theme.accent);
            }
          } else if (((_input$hint3 = input.hint) == null ? void 0 : _input$hint3.kind) === 'lift') {
            var placement = input.placements.get(input.hint.uid);
            var shape = input.shapeOf(input.hint.uid);
            if (placement && shape) {
              var _shape$rotations$plac;
              var cells = (_shape$rotations$plac = shape.rotations[placement.rotation]) != null ? _shape$rotations$plac : shape.cells;
              for (var _iterator4 = _createForOfIteratorHelperLoose(cells), _step4; !(_step4 = _iterator4()).done;) {
                var _step4$value = _step4.value,
                  _cx = _step4$value[0],
                  _cy = _step4$value[1];
                this.highlightCell(cellRectOf(layout, placement.anchor[0] + _cx, placement.anchor[1] + _cy), theme.accent);
              }
            }
          }

          // 提示描边（最上层）
          if (input.hint) {
            if (input.hint.kind === 'place') {
              this.strokeCells(input.hint.cells, input.hint.anchor, theme.accent, 4);
            } else {
              var _placement = input.placements.get(input.hint.uid);
              var _shape = input.shapeOf(input.hint.uid);
              if (_placement && _shape) {
                var _shape$rotations$_pla;
                this.strokeCells((_shape$rotations$_pla = _shape.rotations[_placement.rotation]) != null ? _shape$rotations$_pla : _shape.cells, _placement.anchor, theme.accent, 4);
              }
            }
          }
        };
        _proto2.renderPlaced = function renderPlaced(input) {
          this.placed.begin();
          this.visiblePlacements.clear();
          var g = this.placed.graphics;
          var theme = input.palette;
          var layout = this.layout;
          var labelIndex = 0;
          // 只遮住实际占格，L 形或 T 形拼块的凹处仍可放置。
          for (var _iterator5 = _createForOfIteratorHelperLoose(input.placements), _step5; !(_step5 = _iterator5()).done;) {
            var _input$drag2;
            var _step5$value = _step5.value,
              _uid2 = _step5$value[0],
              placement = _step5$value[1];
            if (((_input$drag2 = input.drag) == null ? void 0 : _input$drag2.uid) === _uid2) continue;
            this.visiblePlacements.set(_uid2, placement);
            var shape = input.shapeOf(_uid2);
            if (shape) {
              for (var _iterator6 = _createForOfIteratorHelperLoose((_shape$rotations$plac2 = shape.rotations[placement.rotation]) != null ? _shape$rotations$plac2 : shape.cells), _step6; !(_step6 = _iterator6()).done;) {
                var _shape$rotations$plac2;
                var _step6$value = _step6.value,
                  x = _step6$value[0],
                  y = _step6$value[1];
                var rect = cellRectOf(layout, placement.anchor[0] + x, placement.anchor[1] + y);
                fillRound(g, rect, this.visibleHeight, mix(theme.cell, theme.hole, 0.2), 255, 0);
              }
            }
            labelIndex += this.drawAnimal(_uid2, placement.anchor, placement.rotation, input, labelIndex, 255, false);
          }
          this.placed.end(labelIndex);
        };
        _proto2.renderDrag = function renderDrag(input) {
          this.dragging.begin();
          var g = this.dragging.graphics;
          var layout = this.layout;
          var cellSize = layout.cellSize;
          var labelIndex = 0;
          if (input.drag) {
            var shape = input.shapeOf(input.drag.uid);
            if (shape) {
              var _shape$rotations$inpu;
              var cells = (_shape$rotations$inpu = shape.rotations[input.drag.rotation]) != null ? _shape$rotations$inpu : shape.cells;
              var dragged = this.dragSpriteRect(input.drag, cells);
              if (input.drag.anchor) {
                var tint = input.drag.valid ? UI_COLORS.valid : UI_COLORS.invalid;
                for (var _iterator7 = _createForOfIteratorHelperLoose(cells), _step7; !(_step7 = _iterator7()).done;) {
                  var _step7$value = _step7.value,
                    cx = _step7$value[0],
                    cy = _step7$value[1];
                  var rect = cellRectOf(layout, input.drag.anchor[0] + cx, input.drag.anchor[1] + cy);
                  fillRound(g, {
                    x: rect.x + 2,
                    y: rect.y + 2,
                    width: rect.width - 4,
                    height: rect.height - 4
                  }, this.visibleHeight, tint, 150, 10);
                }
              } else {
                for (var _iterator8 = _createForOfIteratorHelperLoose(cells), _step8; !(_step8 = _iterator8()).done;) {
                  var _step8$value = _step8.value,
                    _cx2 = _step8$value[0],
                    _cy2 = _step8$value[1];
                  var _rect = {
                    x: input.drag.pixel.x + _cx2 * cellSize,
                    y: input.drag.pixel.y + _cy2 * cellSize,
                    width: cellSize,
                    height: cellSize
                  };
                  fillRound(g, _rect, this.visibleHeight, '#888888', 90, 10);
                }
              }
              labelIndex += this.drawAnimal("drag:" + input.drag.uid, [0, 0], input.drag.rotation, input, labelIndex, input.drag.anchor ? 255 : 170, true, dragged);
            }
          }
          this.dragging.end(labelIndex);
        }

        /** 高亮一个格：外扩柔光 + 内层亮底。 */;
        _proto2.highlightCell = function highlightCell(rect, color) {
          fillRound(this.highlight, {
            x: rect.x + 1,
            y: rect.y + 1,
            width: rect.width - 2,
            height: rect.height - 2
          }, this.visibleHeight, color, 70, 12);
        }

        /**
         * 画一只动物。返回占用的 Label 数（美术动物为 0）。
         * `rectOverride` 仅拖拽时使用：包围盒左上角跟随手指，不吸附到网格。
         */;
        _proto2.drawAnimal = function drawAnimal(uid, anchor, rotation, input, labelIndex, alpha, isDrag, rectOverride, layerOverride) {
          var _shape$rotations$rota;
          var layer = layerOverride != null ? layerOverride : isDrag ? this.dragging : this.placed;
          var rawUid = isDrag ? uid.replace(/^drag:/, '') : uid;
          var animalId = input.animalIdOf(rawUid);
          var shape = input.shapeOf(rawUid);
          if (!shape) return 0;
          var cells = (_shape$rotations$rota = shape.rotations[rotation]) != null ? _shape$rotations$rota : shape.cells;
          var bbox = bboxOf(cells);
          var layout = this.layout;
          var rect = rectOverride != null ? rectOverride : {
            x: cellToPixel(layout, anchor).x,
            y: cellToPixel(layout, anchor).y,
            width: bbox.width * layout.cellSize,
            height: bbox.height * layout.cellSize
          };
          var meta = artMetaOf(animalId);
          var frame = meta ? animalArtFrame(animalId) : null;
          if (meta && frame) {
            layer.art.place(uid, rect.x + rect.width / 2, rect.y + rect.height / 2, meta.cols * layout.cellSize, meta.rows * layout.cellSize, rotation, frame, alpha, !isDrag);
            return 0;
          }
          // 回退：色块 + 每格一个 emoji
          var used = 0;
          var base = animalColor(animalId);
          for (var _iterator9 = _createForOfIteratorHelperLoose(cells), _step9; !(_step9 = _iterator9()).done;) {
            var _step9$value = _step9.value,
              cx = _step9$value[0],
              cy = _step9$value[1];
            var cell = cellRectOf(layout, anchor[0] + cx, anchor[1] + cy);
            if (rectOverride) {
              cell.x = rect.x + cx * layout.cellSize;
              cell.y = rect.y + cy * layout.cellSize;
            }
            fillRound(layer.graphics, cell, this.visibleHeight, base, alpha, 8);
            layer.labels.place(labelIndex + used, {
              x: cell.x + cell.width * 0.1,
              y: cell.y + cell.height * 0.1,
              width: cell.width * 0.8,
              height: cell.height * 0.8
            }, emojiOf(animalId), {
              fontSize: Math.max(16, Math.round(cell.height * 0.64)),
              visibleHeight: this.visibleHeight
            });
            used += 1;
          }
          return used;
        }

        /** 拖拽件的包围盒（左上角 = drag.pixel，尺寸 = 当前朝向包围盒）。 */;
        _proto2.dragSpriteRect = function dragSpriteRect(drag, cells) {
          var bbox = bboxOf(cells);
          return {
            x: drag.pixel.x,
            y: drag.pixel.y,
            width: bbox.width * this.layout.cellSize,
            height: bbox.height * this.layout.cellSize
          };
        };
        _proto2.strokeCells = function strokeCells(cells, anchor, color, width) {
          var g = this.overlay;
          g.strokeColor = colorOf(color);
          g.lineWidth = width;
          for (var _iterator10 = _createForOfIteratorHelperLoose(cells), _step10; !(_step10 = _iterator10()).done;) {
            var _step10$value = _step10.value,
              cx = _step10$value[0],
              cy = _step10$value[1];
            var rect = cellRectOf(this.layout, anchor[0] + cx, anchor[1] + cy);
            var pos = bottomLeft(rect.x, rect.y, rect.height, this.visibleHeight);
            g.roundRect(pos.x + 3, pos.y + 3, rect.width - 6, rect.height - 6, 10);
          }
          g.stroke();
        };
        _createClass(BoardView, [{
          key: "boardLayout",
          get: function get() {
            return this.layout;
          }
        }]);
        return BoardView;
      }());

      /** emoji 由 data 层注入更准确；这里用 uid 前缀做兜底（UI 不硬编码动物表）。 */
      var emojiResolver = function emojiResolver() {
        return '🐾';
      };
      function setEmojiResolver(resolver) {
        emojiResolver = resolver;
      }
      function emojiOf(animalId) {
        return emojiResolver(animalId);
      }
      function boardThemeOf(palette) {
        return palette;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/bundled.generated.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "e52b2r6woZLMoz3Q77fTK4U", "bundled.generated", undefined);
      /* eslint-disable */
      // AUTO-GENERATED by tools/buildData.ts —— 请勿手改。
      // 数据源：data/cfg/*.json、data/levels/*.json
      // TODO(doc-gap): 文档把 cfg/levels 放在 assets/resources 并由运行时读取；
      // MVP 改为构建期打包成 TS 模块，换取 Node 可测与同步加载。
      var GENERATOR_VERSION = exports('GENERATOR_VERSION', "gen-2.0.0");
      var DATA_VERSION = exports('DATA_VERSION', "1797575618350");
      var SHAPES = exports('SHAPES', [{
        "id": "S1",
        "cellCount": 1,
        "cells": [[0, 0]],
        "rotations": [[[0, 0]], [[0, 0]], [[0, 0]], [[0, 0]]],
        "distinctRotationCount": 1,
        "starRating": 1
      }, {
        "id": "S2",
        "cellCount": 2,
        "cells": [[0, 0], [1, 0]],
        "rotations": [[[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1]]],
        "distinctRotationCount": 2,
        "starRating": 1
      }, {
        "id": "S3",
        "cellCount": 3,
        "cells": [[0, 0], [1, 0], [2, 0]],
        "rotations": [[[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]]],
        "distinctRotationCount": 2,
        "starRating": 2
      }, {
        "id": "L3",
        "cellCount": 3,
        "cells": [[0, 0], [0, 1], [1, 1]],
        "rotations": [[[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[1, 0], [0, 1], [1, 1]]],
        "distinctRotationCount": 4,
        "starRating": 2
      }, {
        "id": "O4",
        "cellCount": 4,
        "cells": [[0, 0], [1, 0], [0, 1], [1, 1]],
        "rotations": [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]]],
        "distinctRotationCount": 1,
        "starRating": 2
      }, {
        "id": "I4",
        "cellCount": 4,
        "cells": [[0, 0], [1, 0], [2, 0], [3, 0]],
        "rotations": [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]]],
        "distinctRotationCount": 2,
        "starRating": 2
      }, {
        "id": "L4",
        "cellCount": 4,
        "cells": [[0, 0], [0, 1], [0, 2], [1, 2]],
        "rotations": [[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]], [[2, 0], [0, 1], [1, 1], [2, 1]]],
        "distinctRotationCount": 4,
        "starRating": 2
      }, {
        "id": "T4",
        "cellCount": 4,
        "cells": [[0, 0], [1, 0], [2, 0], [1, 1]],
        "rotations": [[[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [0, 2]]],
        "distinctRotationCount": 4,
        "starRating": 3
      }, {
        "id": "S4",
        "cellCount": 4,
        "cells": [[1, 0], [2, 0], [0, 1], [1, 1]],
        "rotations": [[[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]]],
        "distinctRotationCount": 2,
        "starRating": 3
      }, {
        "id": "X5",
        "cellCount": 5,
        "cells": [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
        "rotations": [[[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]],
        "distinctRotationCount": 1,
        "starRating": 4
      }, {
        "id": "U5",
        "cellCount": 5,
        "cells": [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
        "rotations": [[[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]], [[0, 0], [1, 0], [1, 1], [0, 2], [1, 2]]],
        "distinctRotationCount": 4,
        "starRating": 4
      }, {
        "id": "P5",
        "cellCount": 5,
        "cells": [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
        "rotations": [[[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1]], [[1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]]],
        "distinctRotationCount": 4,
        "starRating": 4
      }, {
        "id": "I5",
        "cellCount": 5,
        "cells": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
        "rotations": [[[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]]],
        "distinctRotationCount": 2,
        "starRating": 4
      }, {
        "id": "V5",
        "cellCount": 5,
        "cells": [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
        "rotations": [[[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]]],
        "distinctRotationCount": 4,
        "starRating": 4
      }, {
        "id": "H6",
        "cellCount": 6,
        "cells": [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
        "rotations": [[[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]],
        "distinctRotationCount": 2,
        "starRating": 5
      }, {
        "id": "P8",
        "cellCount": 8,
        "cells": [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]],
        "rotations": [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]], [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]],
        "distinctRotationCount": 4,
        "starRating": 5
      }]);
      var ANIMALS = exports('ANIMALS', [{
        "id": "A01",
        "name": "兔子",
        "shapeId": "S1",
        "firstLevel": 1,
        "emoji": "🐰"
      }, {
        "id": "A04",
        "name": "腊肠犬",
        "shapeId": "S2",
        "firstLevel": 2,
        "emoji": "🐕"
      }, {
        "id": "A06",
        "name": "兔子（胖）",
        "shapeId": "S3",
        "firstLevel": 9,
        "emoji": "🐇"
      }, {
        "id": "A07",
        "name": "猫",
        "shapeId": "L3",
        "firstLevel": 5,
        "emoji": "🐈"
      }, {
        "id": "A08",
        "name": "柯基",
        "shapeId": "O4",
        "firstLevel": 4,
        "emoji": "🐶"
      }, {
        "id": "A09",
        "name": "猪",
        "shapeId": "S4",
        "firstLevel": 12,
        "emoji": "🐷"
      }, {
        "id": "A10",
        "name": "仙鹤",
        "shapeId": "I4",
        "firstLevel": 7,
        "emoji": "🦢"
      }, {
        "id": "A11",
        "name": "狐狸",
        "shapeId": "L4",
        "firstLevel": 11,
        "emoji": "🦊"
      }, {
        "id": "A12",
        "name": "猫头鹰",
        "shapeId": "T4",
        "firstLevel": 14,
        "emoji": "🦉"
      }, {
        "id": "A14",
        "name": "松鼠",
        "shapeId": "X5",
        "firstLevel": 31,
        "emoji": "🐿️"
      }, {
        "id": "A15",
        "name": "浣熊",
        "shapeId": "U5",
        "firstLevel": 32,
        "emoji": "🦝"
      }, {
        "id": "A16",
        "name": "水獭",
        "shapeId": "P5",
        "firstLevel": 33,
        "emoji": "🦦"
      }, {
        "id": "A17",
        "name": "长颈鹿",
        "shapeId": "I5",
        "firstLevel": 34,
        "emoji": "🦒"
      }, {
        "id": "A18",
        "name": "考拉",
        "shapeId": "V5",
        "firstLevel": 35,
        "emoji": "🐨"
      }, {
        "id": "A19",
        "name": "大象",
        "shapeId": "H6",
        "firstLevel": 41,
        "emoji": "🐘"
      }, {
        "id": "A20",
        "name": "鲸鱼",
        "shapeId": "P8",
        "firstLevel": 42,
        "emoji": "🐋"
      }]);
      var SKINS = exports('SKINS', [{
        "id": "SK1",
        "name": "森林",
        "unlock": {
          "clearLevel": 5,
          "adSlotId": "AD05"
        },
        "backgroundId": "bg_forest",
        "bgmId": "bgm_forest",
        "variantRule": "base",
        "palette": {
          "bg": "#c4dfbf",
          "board": "#fff9e7",
          "cell": "#a0c39c",
          "hole": "#719975",
          "text": "#564335",
          "accent": "#ff987e"
        }
      }, {
        "id": "SK2",
        "name": "雪地",
        "unlock": {
          "stars": 15,
          "leaves": 80,
          "adSlotId": "AD05"
        },
        "backgroundId": "bg_snow",
        "bgmId": "bgm_snow",
        "variantRule": "inverted",
        "palette": {
          "bg": "#dfe9f3",
          "board": "#c3d7e8",
          "cell": "#f4f9ff",
          "hole": "#9fb4c7",
          "text": "#243447",
          "accent": "#5aa9e6"
        }
      }]);
      var ADS = exports('ADS', {
        "globalDailyLimit": 12,
        "slots": [{
          "id": "AD01",
          "type": "rewarded",
          "reward": {
            "kind": "stamina",
            "amount": 3
          },
          "dailyLimit": 99,
          "cooldownSec": 0,
          "priority": 1,
          "bypassGlobalLimit": true
        }, {
          "id": "AD02",
          "type": "rewarded",
          "reward": {
            "kind": "double",
            "amount": 2
          },
          "dailyLimit": 3,
          "cooldownSec": 20,
          "priority": 2
        }, {
          "id": "AD03",
          "type": "rewarded",
          "reward": {
            "kind": "hint",
            "amount": 1
          },
          "dailyLimit": 2,
          "cooldownSec": 30,
          "priority": 3
        }, {
          "id": "AD04",
          "type": "rewarded",
          "reward": {
            "kind": "undo",
            "amount": 3
          },
          "dailyLimit": 2,
          "cooldownSec": 30,
          "priority": 3
        }, {
          "id": "AD05",
          "type": "rewarded",
          "reward": {
            "kind": "unlock",
            "amount": 1
          },
          "dailyLimit": 1,
          "cooldownSec": 0,
          "priority": 4
        }]
      });
      var ECONOMY = exports('ECONOMY', {
        "maxStamina": 5,
        "staminaRegenSec": 1800,
        "freeUndo": 3,
        "ad04UndoGrant": 3,
        "freeHint": 100,
        "leafFirstClear": 10,
        "leafReplayByStars": [3, 6, 10],
        "leafChallengeBonus": 5,
        "replayRewardsPerLevelPerDay": 1,
        "skinPriceLeaves": 80,
        "accessoryPriceLeaves": 50,
        "chapterChestRatio": 0.8
      });
      var STRINGS = exports('STRINGS', {
        "app.title": "动物排排站",
        "home.start": "开始游戏",
        "home.continue": "继续第 {level} 关",
        "home.levels": "选关",
        "home.gallery": "图鉴",
        "home.skins": "皮肤",
        "home.staminaAd": "看广告 +{n} 体力",
        "home.staminaRecover": "体力 {time} 后恢复 +1",
        "hud.stamina": "体力",
        "hud.leaves": "叶片",
        "tray.guide": "轻点旋转  ·  拖到空格里",
        "hud.undo": "撤销",
        "hud.hint": "提示",
        "hud.pause": "暂停",
        "hud.level": "第 {level} 关",
        "hud.undoLeft": "剩余 {n}",
        "hud.hintLeft": "剩余 {n}",
        "levelSelect.title": "选择关卡",
        "levelSelect.locked": "未解锁",
        "levelSelect.stars": "{n} 星",
        "gallery.title": "动物图鉴",
        "gallery.empty": "还没收录动物，去玩一关吧",
        "gallery.progress": "已收录 {done} / {total}",
        "skin.title": "主题皮肤",
        "settings.title": "设置",
        "settings.music": "音乐",
        "settings.sfx": "音效",
        "settings.haptics": "震动",
        "settings.freeJump": "任意跳关",
        "settings.editor": "关卡编辑器（开发）",
        "skin.owned": "已拥有",
        "skin.equipped": "使用中",
        "skin.locked": "未解锁",
        "skin.unlockAd": "看广告解锁",
        "result.winTitle": "通关！",
        "result.loseTitle": "时间到",
        "result.stars": "星级",
        "result.leaves": "获得叶片",
        "result.double": "看广告，叶片 ×2",
        "result.doubled": "叶片已翻倍",
        "result.next": "下一关",
        "result.replay": "重玩",
        "result.home": "返回首页",
        "result.best": "最佳成绩 {n} 秒",
        "pause.title": "已暂停",
        "pause.resume": "继续",
        "pause.restart": "重开（-1 体力）",
        "pause.quit": "退出（不返还体力）",
        "ad.loading": "广告加载中…",
        "ad.playing": "模拟广告播放中…",
        "ad.rewarded": "奖励已到账",
        "ad.unavailable": "广告暂不可用，稍后再试",
        "ad.dailyLimit": "今日广告次数已用完",
        "ad.cooldown": "广告冷却中，稍后再试",
        "ad.notCompleted": "未看完广告，未发放奖励",
        "ad.staminaFull": "体力已满",
        "ad.alreadyUnlocked": "已解锁",
        "toast.noStamina": "体力不足，看广告可 +3",
        "toast.levelLocked": "先通关上一关",
        "toast.undoEmpty": "没有可撤销的操作",
        "toast.undoQuotaEmpty": "撤销次数用尽，看广告可 +3",
        "toast.hintQuotaEmpty": "提示次数用尽，看广告可 +1",
        "toast.stillUnplaced": "还有 {n} 只动物没放",
        "toast.saveReadOnly": "读档失败，本次进度不会保存，请重启",
        "toast.saveFailed": "进度保存失败，可重试",
        "toast.hintNoSolution": "这关数据异常（无解）",
        "error.outOfBounds": "放不进网格",
        "error.terrain": "这里有洞",
        "error.occupied": "这里已经有动物了",
        "error.invalidRotation": "朝向非法",
        "guide.L001.drag": "把动物拖进格子",
        "guide.L002.bubble": "所有格子填满就过关",
        "guide.L005.rotate": "点一下转个方向",
        "guide.L008.lift": "放错了可以拖出来",
        "confirm.clearProgress": "确定清除全部进度？",
        "common.yes": "确定",
        "common.no": "取消",
        "common.close": "关闭",
        "common.ok": "知道了"
      });
      var LEVELS = exports('LEVELS', [{
        "id": "L001",
        "chapter": 1,
        "rows": 3,
        "cols": 3,
        "mask": ["...", ".#.", "..."],
        "animals": [{
          "uid": "L001-01",
          "animalId": "A06"
        }, {
          "uid": "L001-02",
          "animalId": "A07"
        }, {
          "uid": "L001-03",
          "animalId": "A04"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 2.565,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2930982604,
        "solutions": [[{
          "uid": "L001-01",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L001-02",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L001-03",
          "rotation": 0,
          "anchor": [0, 0]
        }], [{
          "uid": "L001-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L001-02",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L001-03",
          "rotation": 1,
          "anchor": [2, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 8,
          "nodes": 23,
          "solutionCount": 8,
          "shapeComplexity": 1.6666666666666667,
          "holeRatio": 0.11111111111111116
        }
      }, {
        "id": "L002",
        "chapter": 1,
        "rows": 3,
        "cols": 3,
        "mask": ["...", "...", ".#."],
        "animals": [{
          "uid": "L002-01",
          "animalId": "A06"
        }, {
          "uid": "L002-02",
          "animalId": "A07"
        }, {
          "uid": "L002-03",
          "animalId": "A01"
        }, {
          "uid": "L002-04",
          "animalId": "A01"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 2.621,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2018692497,
        "solutions": [[{
          "uid": "L002-01",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L002-02",
          "rotation": 3,
          "anchor": [1, 0]
        }, {
          "uid": "L002-03",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L002-04",
          "rotation": 0,
          "anchor": [1, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 8,
          "nodes": 81,
          "solutionCount": 24,
          "shapeComplexity": 1.5,
          "holeRatio": 0.11111111111111116
        }
      }, {
        "id": "L003",
        "chapter": 1,
        "rows": 3,
        "cols": 3,
        "mask": ["#..", "...", "..."],
        "animals": [{
          "uid": "L003-01",
          "animalId": "A07"
        }, {
          "uid": "L003-02",
          "animalId": "A07"
        }, {
          "uid": "L003-03",
          "animalId": "A01"
        }, {
          "uid": "L003-04",
          "animalId": "A01"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 2.686,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3722213730,
        "solutions": [[{
          "uid": "L003-01",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L003-02",
          "rotation": 3,
          "anchor": [1, 1]
        }, {
          "uid": "L003-03",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L003-04",
          "rotation": 0,
          "anchor": [0, 2]
        }]],
        "difficultyFeatures": {
          "terrainCells": 8,
          "nodes": 122,
          "solutionCount": 32,
          "shapeComplexity": 1.5,
          "holeRatio": 0.11111111111111116
        }
      }, {
        "id": "L004",
        "chapter": 1,
        "rows": 4,
        "cols": 3,
        "mask": ["...", "...", "...", ".##"],
        "animals": [{
          "uid": "L004-01",
          "animalId": "A06"
        }, {
          "uid": "L004-02",
          "animalId": "A07"
        }, {
          "uid": "L004-03",
          "animalId": "A04"
        }, {
          "uid": "L004-04",
          "animalId": "A04"
        }],
        "timeLimit": 20,
        "parTime": 11,
        "difficulty": 2.76,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2741799130,
        "solutions": [[{
          "uid": "L004-01",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L004-02",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L004-03",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L004-04",
          "rotation": 0,
          "anchor": [0, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 10,
          "nodes": 93,
          "solutionCount": 20,
          "shapeComplexity": 1.5,
          "holeRatio": 0.16666666666666663
        }
      }, {
        "id": "L005",
        "chapter": 1,
        "rows": 3,
        "cols": 4,
        "mask": ["....", "....", ".#.."],
        "animals": [{
          "uid": "L005-01",
          "animalId": "A06"
        }, {
          "uid": "L005-02",
          "animalId": "A07"
        }, {
          "uid": "L005-03",
          "animalId": "A07"
        }, {
          "uid": "L005-04",
          "animalId": "A04"
        }],
        "timeLimit": 22,
        "parTime": 12,
        "difficulty": 2.831,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1173042568,
        "solutions": [[{
          "uid": "L005-01",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L005-02",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L005-03",
          "rotation": 3,
          "anchor": [2, 1]
        }, {
          "uid": "L005-04",
          "rotation": 0,
          "anchor": [2, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 11,
          "nodes": 109,
          "solutionCount": 16,
          "shapeComplexity": 1.75,
          "holeRatio": 0.08333333333333337
        }
      }, {
        "id": "L006",
        "chapter": 1,
        "rows": 4,
        "cols": 4,
        "mask": ["...#", "....", "#..#", "...#"],
        "animals": [{
          "uid": "L006-01",
          "animalId": "A07"
        }, {
          "uid": "L006-02",
          "animalId": "A07"
        }, {
          "uid": "L006-03",
          "animalId": "A04"
        }, {
          "uid": "L006-04",
          "animalId": "A04"
        }, {
          "uid": "L006-05",
          "animalId": "A01"
        }, {
          "uid": "L006-06",
          "animalId": "A01"
        }],
        "timeLimit": 23,
        "parTime": 13,
        "difficulty": 2.888,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3133447191,
        "solutions": [[{
          "uid": "L006-01",
          "rotation": 1,
          "anchor": [2, 1]
        }, {
          "uid": "L006-02",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L006-03",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L006-04",
          "rotation": 1,
          "anchor": [1, 2]
        }, {
          "uid": "L006-05",
          "rotation": 0,
          "anchor": [2, 3]
        }, {
          "uid": "L006-06",
          "rotation": 0,
          "anchor": [0, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 12,
          "nodes": 143,
          "solutionCount": 32,
          "shapeComplexity": 1.3333333333333333,
          "holeRatio": 0.25
        }
      }, {
        "id": "L007",
        "chapter": 1,
        "rows": 4,
        "cols": 4,
        "mask": ["...#", "....", "....", "#..."],
        "animals": [{
          "uid": "L007-01",
          "animalId": "A06"
        }, {
          "uid": "L007-02",
          "animalId": "A06"
        }, {
          "uid": "L007-03",
          "animalId": "A07"
        }, {
          "uid": "L007-04",
          "animalId": "A07"
        }, {
          "uid": "L007-05",
          "animalId": "A04"
        }],
        "timeLimit": 27,
        "parTime": 15,
        "difficulty": 2.982,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3367364882,
        "solutions": [[{
          "uid": "L007-01",
          "rotation": 1,
          "anchor": [3, 1]
        }, {
          "uid": "L007-02",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L007-03",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L007-04",
          "rotation": 3,
          "anchor": [1, 1]
        }, {
          "uid": "L007-05",
          "rotation": 0,
          "anchor": [1, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 14,
          "nodes": 169,
          "solutionCount": 32,
          "shapeComplexity": 1.8,
          "holeRatio": 0.125
        }
      }, {
        "id": "L008",
        "chapter": 1,
        "rows": 4,
        "cols": 4,
        "mask": [".##.", "....", ".#..", "...."],
        "animals": [{
          "uid": "L008-01",
          "animalId": "A06"
        }, {
          "uid": "L008-02",
          "animalId": "A07"
        }, {
          "uid": "L008-03",
          "animalId": "A07"
        }, {
          "uid": "L008-04",
          "animalId": "A04"
        }, {
          "uid": "L008-05",
          "animalId": "A04"
        }],
        "timeLimit": 25,
        "parTime": 14,
        "difficulty": 3.033,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1615988086,
        "solutions": [[{
          "uid": "L008-01",
          "rotation": 1,
          "anchor": [3, 0]
        }, {
          "uid": "L008-02",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L008-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L008-04",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L008-05",
          "rotation": 1,
          "anchor": [0, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 13,
          "nodes": 230,
          "solutionCount": 28,
          "shapeComplexity": 1.6,
          "holeRatio": 0.1875
        }
      }, {
        "id": "L009",
        "chapter": 1,
        "rows": 4,
        "cols": 4,
        "mask": ["....", "..##", "...#", "...."],
        "animals": [{
          "uid": "L009-01",
          "animalId": "A06"
        }, {
          "uid": "L009-02",
          "animalId": "A07"
        }, {
          "uid": "L009-03",
          "animalId": "A07"
        }, {
          "uid": "L009-04",
          "animalId": "A04"
        }, {
          "uid": "L009-05",
          "animalId": "A01"
        }, {
          "uid": "L009-06",
          "animalId": "A01"
        }],
        "timeLimit": 25,
        "parTime": 14,
        "difficulty": 3.1,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3030676880,
        "solutions": [[{
          "uid": "L009-01",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L009-02",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L009-03",
          "rotation": 1,
          "anchor": [1, 2]
        }, {
          "uid": "L009-04",
          "rotation": 0,
          "anchor": [2, 3]
        }, {
          "uid": "L009-05",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L009-06",
          "rotation": 0,
          "anchor": [3, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 13,
          "nodes": 377,
          "solutionCount": 32,
          "shapeComplexity": 1.5,
          "holeRatio": 0.1875
        }
      }, {
        "id": "L010",
        "chapter": 1,
        "rows": 4,
        "cols": 4,
        "mask": ["....", "....", "..##", "...."],
        "animals": [{
          "uid": "L010-01",
          "animalId": "A06"
        }, {
          "uid": "L010-02",
          "animalId": "A06"
        }, {
          "uid": "L010-03",
          "animalId": "A07"
        }, {
          "uid": "L010-04",
          "animalId": "A07"
        }, {
          "uid": "L010-05",
          "animalId": "A04"
        }],
        "timeLimit": 27,
        "parTime": 15,
        "difficulty": 3.153,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 196369588,
        "solutions": [[{
          "uid": "L010-01",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L010-02",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L010-03",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L010-04",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L010-05",
          "rotation": 0,
          "anchor": [2, 0]
        }], [{
          "uid": "L010-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L010-02",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L010-04",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L010-03",
          "rotation": 3,
          "anchor": [2, 0]
        }, {
          "uid": "L010-05",
          "rotation": 0,
          "anchor": [0, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 14,
          "nodes": 352,
          "solutionCount": 24,
          "shapeComplexity": 1.8,
          "holeRatio": 0.125
        }
      }, {
        "id": "L011",
        "chapter": 2,
        "rows": 4,
        "cols": 4,
        "mask": ["....", ".#..", "....", "...."],
        "animals": [{
          "uid": "L011-01",
          "animalId": "A08"
        }, {
          "uid": "L011-02",
          "animalId": "A09"
        }, {
          "uid": "L011-03",
          "animalId": "A06"
        }, {
          "uid": "L011-04",
          "animalId": "A04"
        }, {
          "uid": "L011-05",
          "animalId": "A01"
        }, {
          "uid": "L011-06",
          "animalId": "A01"
        }],
        "timeLimit": 29,
        "parTime": 16,
        "difficulty": 3.221,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1679553561,
        "solutions": [[{
          "uid": "L011-01",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L011-02",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L011-03",
          "rotation": 1,
          "anchor": [0, 1]
        }, {
          "uid": "L011-04",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L011-05",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L011-06",
          "rotation": 0,
          "anchor": [3, 3]
        }], [{
          "uid": "L011-01",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L011-03",
          "rotation": 1,
          "anchor": [0, 1]
        }, {
          "uid": "L011-04",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L011-06",
          "rotation": 0,
          "anchor": [3, 3]
        }, {
          "uid": "L011-02",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L011-05",
          "rotation": 0,
          "anchor": [1, 2]
        }]],
        "difficultyFeatures": {
          "terrainCells": 15,
          "nodes": 661,
          "solutionCount": 22,
          "shapeComplexity": 1.6666666666666667,
          "holeRatio": 0.0625
        }
      }, {
        "id": "L012",
        "chapter": 2,
        "rows": 4,
        "cols": 4,
        "mask": ["....", "....", "....", "...#"],
        "animals": [{
          "uid": "L012-01",
          "animalId": "A09"
        }, {
          "uid": "L012-02",
          "animalId": "A09"
        }, {
          "uid": "L012-03",
          "animalId": "A10"
        }, {
          "uid": "L012-04",
          "animalId": "A01"
        }, {
          "uid": "L012-05",
          "animalId": "A01"
        }, {
          "uid": "L012-06",
          "animalId": "A01"
        }],
        "timeLimit": 29,
        "parTime": 16,
        "difficulty": 3.28,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1593430857,
        "solutions": [[{
          "uid": "L012-01",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L012-02",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L012-03",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L012-04",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L012-05",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L012-06",
          "rotation": 0,
          "anchor": [1, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 15,
          "nodes": 804,
          "solutionCount": 32,
          "shapeComplexity": 1.8333333333333333,
          "holeRatio": 0.0625
        }
      }, {
        "id": "L013",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": ["#..##", "#...#", ".....", "#....", "....."],
        "animals": [{
          "uid": "L013-01",
          "animalId": "A09"
        }, {
          "uid": "L013-02",
          "animalId": "A10"
        }, {
          "uid": "L013-03",
          "animalId": "A06"
        }, {
          "uid": "L013-04",
          "animalId": "A07"
        }, {
          "uid": "L013-05",
          "animalId": "A04"
        }, {
          "uid": "L013-06",
          "animalId": "A04"
        }, {
          "uid": "L013-07",
          "animalId": "A01"
        }],
        "timeLimit": 34,
        "parTime": 19,
        "difficulty": 3.343,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 501086924,
        "solutions": [[{
          "uid": "L013-01",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L013-02",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L013-03",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L013-04",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L013-05",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L013-06",
          "rotation": 0,
          "anchor": [3, 4]
        }, {
          "uid": "L013-07",
          "rotation": 0,
          "anchor": [0, 2]
        }]],
        "difficultyFeatures": {
          "terrainCells": 19,
          "nodes": 382,
          "solutionCount": 32,
          "shapeComplexity": 1.7142857142857142,
          "holeRatio": 0.24
        }
      }, {
        "id": "L014",
        "chapter": 2,
        "rows": 4,
        "cols": 5,
        "mask": [".....", ".....", "#.#.#", "....."],
        "animals": [{
          "uid": "L014-01",
          "animalId": "A09"
        }, {
          "uid": "L014-02",
          "animalId": "A09"
        }, {
          "uid": "L014-03",
          "animalId": "A10"
        }, {
          "uid": "L014-04",
          "animalId": "A07"
        }, {
          "uid": "L014-05",
          "animalId": "A01"
        }, {
          "uid": "L014-06",
          "animalId": "A01"
        }],
        "timeLimit": 31,
        "parTime": 17,
        "difficulty": 3.464,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 924736516,
        "solutions": [[{
          "uid": "L014-01",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L014-02",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L014-03",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L014-04",
          "rotation": 2,
          "anchor": [3, 0]
        }, {
          "uid": "L014-05",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L014-06",
          "rotation": 0,
          "anchor": [0, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 17,
          "nodes": 373,
          "solutionCount": 8,
          "shapeComplexity": 2,
          "holeRatio": 0.15000000000000002
        }
      }, {
        "id": "L015",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": ["....#", ".....", "...#.", "...#.", "..#.."],
        "animals": [{
          "uid": "L015-01",
          "animalId": "A08"
        }, {
          "uid": "L015-02",
          "animalId": "A08"
        }, {
          "uid": "L015-03",
          "animalId": "A09"
        }, {
          "uid": "L015-04",
          "animalId": "A10"
        }, {
          "uid": "L015-05",
          "animalId": "A07"
        }, {
          "uid": "L015-06",
          "animalId": "A04"
        }],
        "timeLimit": 38,
        "parTime": 21,
        "difficulty": 3.527,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1081014701,
        "solutions": [[{
          "uid": "L015-01",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L015-02",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L015-03",
          "rotation": 1,
          "anchor": [3, 0]
        }, {
          "uid": "L015-04",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L015-05",
          "rotation": 3,
          "anchor": [3, 3]
        }, {
          "uid": "L015-06",
          "rotation": 0,
          "anchor": [0, 0]
        }], [{
          "uid": "L015-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L015-03",
          "rotation": 1,
          "anchor": [3, 0]
        }, {
          "uid": "L015-04",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L015-05",
          "rotation": 3,
          "anchor": [3, 3]
        }, {
          "uid": "L015-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L015-06",
          "rotation": 0,
          "anchor": [0, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 21,
          "nodes": 314,
          "solutionCount": 8,
          "shapeComplexity": 2,
          "holeRatio": 0.16000000000000003
        }
      }, {
        "id": "L016",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": ["...#.", "...#.", "...#.", ".....", "....."],
        "animals": [{
          "uid": "L016-01",
          "animalId": "A10"
        }, {
          "uid": "L016-02",
          "animalId": "A10"
        }, {
          "uid": "L016-03",
          "animalId": "A10"
        }, {
          "uid": "L016-04",
          "animalId": "A07"
        }, {
          "uid": "L016-05",
          "animalId": "A07"
        }, {
          "uid": "L016-06",
          "animalId": "A07"
        }, {
          "uid": "L016-07",
          "animalId": "A01"
        }],
        "timeLimit": 40,
        "parTime": 22,
        "difficulty": 3.597,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 176916670,
        "solutions": [[{
          "uid": "L016-01",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L016-02",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L016-03",
          "rotation": 1,
          "anchor": [4, 0]
        }, {
          "uid": "L016-04",
          "rotation": 2,
          "anchor": [0, 0]
        }, {
          "uid": "L016-05",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L016-06",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L016-07",
          "rotation": 0,
          "anchor": [3, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 22,
          "nodes": 1310,
          "solutionCount": 32,
          "shapeComplexity": 1.8571428571428572,
          "holeRatio": 0.12
        }
      }, {
        "id": "L017",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".....", ".....", "#....", ".....", "...#."],
        "animals": [{
          "uid": "L017-01",
          "animalId": "A08"
        }, {
          "uid": "L017-02",
          "animalId": "A10"
        }, {
          "uid": "L017-03",
          "animalId": "A10"
        }, {
          "uid": "L017-04",
          "animalId": "A06"
        }, {
          "uid": "L017-05",
          "animalId": "A07"
        }, {
          "uid": "L017-06",
          "animalId": "A07"
        }, {
          "uid": "L017-07",
          "animalId": "A04"
        }],
        "timeLimit": 41,
        "parTime": 23,
        "difficulty": 3.649,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 299780997,
        "solutions": [[{
          "uid": "L017-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L017-02",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L017-03",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L017-04",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L017-05",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L017-06",
          "rotation": 2,
          "anchor": [3, 0]
        }, {
          "uid": "L017-07",
          "rotation": 1,
          "anchor": [4, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 23,
          "nodes": 1797,
          "solutionCount": 32,
          "shapeComplexity": 1.8571428571428572,
          "holeRatio": 0.07999999999999996
        }
      }, {
        "id": "L018",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".##.#", ".....", ".....", ".....", "....."],
        "animals": [{
          "uid": "L018-01",
          "animalId": "A08"
        }, {
          "uid": "L018-02",
          "animalId": "A08"
        }, {
          "uid": "L018-03",
          "animalId": "A09"
        }, {
          "uid": "L018-04",
          "animalId": "A09"
        }, {
          "uid": "L018-05",
          "animalId": "A10"
        }, {
          "uid": "L018-06",
          "animalId": "A01"
        }, {
          "uid": "L018-07",
          "animalId": "A01"
        }],
        "timeLimit": 40,
        "parTime": 22,
        "difficulty": 3.71,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2236482378,
        "solutions": [[{
          "uid": "L018-01",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L018-02",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L018-03",
          "rotation": 1,
          "anchor": [3, 0]
        }, {
          "uid": "L018-04",
          "rotation": 1,
          "anchor": [3, 2]
        }, {
          "uid": "L018-05",
          "rotation": 1,
          "anchor": [0, 1]
        }, {
          "uid": "L018-06",
          "rotation": 0,
          "anchor": [3, 4]
        }, {
          "uid": "L018-07",
          "rotation": 0,
          "anchor": [0, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 22,
          "nodes": 1868,
          "solutionCount": 32,
          "shapeComplexity": 2,
          "holeRatio": 0.12
        }
      }, {
        "id": "L019",
        "chapter": 2,
        "rows": 6,
        "cols": 5,
        "mask": [".....", ".....", ".....", "..#..", "....#", "#...."],
        "animals": [{
          "uid": "L019-01",
          "animalId": "A08"
        }, {
          "uid": "L019-02",
          "animalId": "A09"
        }, {
          "uid": "L019-03",
          "animalId": "A10"
        }, {
          "uid": "L019-04",
          "animalId": "A10"
        }, {
          "uid": "L019-05",
          "animalId": "A10"
        }, {
          "uid": "L019-06",
          "animalId": "A10"
        }, {
          "uid": "L019-07",
          "animalId": "A06"
        }],
        "timeLimit": 47,
        "parTime": 26,
        "difficulty": 3.77,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 81363860,
        "solutions": [[{
          "uid": "L019-01",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L019-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L019-03",
          "rotation": 1,
          "anchor": [3, 0]
        }, {
          "uid": "L019-04",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L019-05",
          "rotation": 1,
          "anchor": [4, 0]
        }, {
          "uid": "L019-06",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L019-07",
          "rotation": 1,
          "anchor": [0, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 27,
          "nodes": 1315,
          "solutionCount": 32,
          "shapeComplexity": 2.142857142857143,
          "holeRatio": 0.09999999999999998
        }
      }, {
        "id": "L020",
        "chapter": 2,
        "rows": 6,
        "cols": 6,
        "mask": ["#.....", "###.#.", "#...#.", "......", "#.....", "....#."],
        "animals": [{
          "uid": "L020-01",
          "animalId": "A09"
        }, {
          "uid": "L020-02",
          "animalId": "A09"
        }, {
          "uid": "L020-03",
          "animalId": "A10"
        }, {
          "uid": "L020-04",
          "animalId": "A10"
        }, {
          "uid": "L020-05",
          "animalId": "A10"
        }, {
          "uid": "L020-06",
          "animalId": "A10"
        }, {
          "uid": "L020-07",
          "animalId": "A07"
        }],
        "timeLimit": 47,
        "parTime": 26,
        "difficulty": 3.826,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1634800257,
        "solutions": [[{
          "uid": "L020-01",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L020-02",
          "rotation": 1,
          "anchor": [4, 3]
        }, {
          "uid": "L020-03",
          "rotation": 1,
          "anchor": [3, 1]
        }, {
          "uid": "L020-04",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L020-05",
          "rotation": 0,
          "anchor": [0, 5]
        }, {
          "uid": "L020-06",
          "rotation": 1,
          "anchor": [5, 0]
        }, {
          "uid": "L020-07",
          "rotation": 3,
          "anchor": [1, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 27,
          "nodes": 748,
          "solutionCount": 32,
          "shapeComplexity": 2.2857142857142856,
          "holeRatio": 0.25
        }
      }, {
        "id": "L021",
        "chapter": 3,
        "rows": 6,
        "cols": 6,
        "mask": ["......", "......", ".##..#", ".....#", ".....#", "##..##"],
        "animals": [{
          "uid": "L021-01",
          "animalId": "A08"
        }, {
          "uid": "L021-02",
          "animalId": "A09"
        }, {
          "uid": "L021-03",
          "animalId": "A10"
        }, {
          "uid": "L021-04",
          "animalId": "A12"
        }, {
          "uid": "L021-05",
          "animalId": "A06"
        }, {
          "uid": "L021-06",
          "animalId": "A06"
        }, {
          "uid": "L021-07",
          "animalId": "A07"
        }, {
          "uid": "L021-08",
          "animalId": "A01"
        }, {
          "uid": "L021-09",
          "animalId": "A01"
        }],
        "timeLimit": 47,
        "parTime": 26,
        "difficulty": 3.893,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3880966564,
        "solutions": [[{
          "uid": "L021-01",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L021-02",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L021-03",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L021-04",
          "rotation": 3,
          "anchor": [0, 0]
        }, {
          "uid": "L021-05",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L021-06",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L021-07",
          "rotation": 2,
          "anchor": [4, 0]
        }, {
          "uid": "L021-08",
          "rotation": 0,
          "anchor": [4, 3]
        }, {
          "uid": "L021-09",
          "rotation": 0,
          "anchor": [2, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 27,
          "nodes": 1496,
          "solutionCount": 32,
          "shapeComplexity": 2,
          "holeRatio": 0.25
        }
      }, {
        "id": "L022",
        "chapter": 3,
        "rows": 6,
        "cols": 6,
        "mask": ["......", ".#....", ".....#", ".....#", ".....#", "...#.."],
        "animals": [{
          "uid": "L022-01",
          "animalId": "A08"
        }, {
          "uid": "L022-02",
          "animalId": "A09"
        }, {
          "uid": "L022-03",
          "animalId": "A11"
        }, {
          "uid": "L022-04",
          "animalId": "A11"
        }, {
          "uid": "L022-05",
          "animalId": "A11"
        }, {
          "uid": "L022-06",
          "animalId": "A12"
        }, {
          "uid": "L022-07",
          "animalId": "A07"
        }, {
          "uid": "L022-08",
          "animalId": "A07"
        }, {
          "uid": "L022-09",
          "animalId": "A01"
        }],
        "timeLimit": 54,
        "parTime": 30,
        "difficulty": 4.055,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 651868084,
        "solutions": [[{
          "uid": "L022-01",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L022-02",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L022-03",
          "rotation": 2,
          "anchor": [3, 3]
        }, {
          "uid": "L022-04",
          "rotation": 3,
          "anchor": [0, 2]
        }, {
          "uid": "L022-05",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L022-06",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L022-07",
          "rotation": 1,
          "anchor": [0, 4]
        }, {
          "uid": "L022-08",
          "rotation": 2,
          "anchor": [4, 0]
        }, {
          "uid": "L022-09",
          "rotation": 0,
          "anchor": [5, 5]
        }]],
        "difficultyFeatures": {
          "terrainCells": 31,
          "nodes": 2967,
          "solutionCount": 32,
          "shapeComplexity": 2.111111111111111,
          "holeRatio": 0.13888888888888884
        }
      }, {
        "id": "L023",
        "chapter": 3,
        "rows": 6,
        "cols": 7,
        "mask": ["##...#.", "#....#.", "#..#...", "#......", "....#..", "..#...."],
        "animals": [{
          "uid": "L023-01",
          "animalId": "A08"
        }, {
          "uid": "L023-02",
          "animalId": "A09"
        }, {
          "uid": "L023-03",
          "animalId": "A09"
        }, {
          "uid": "L023-04",
          "animalId": "A10"
        }, {
          "uid": "L023-05",
          "animalId": "A11"
        }, {
          "uid": "L023-06",
          "animalId": "A11"
        }, {
          "uid": "L023-07",
          "animalId": "A11"
        }, {
          "uid": "L023-08",
          "animalId": "A04"
        }, {
          "uid": "L023-09",
          "animalId": "A01"
        }, {
          "uid": "L023-10",
          "animalId": "A01"
        }],
        "timeLimit": 56,
        "parTime": 31,
        "difficulty": 4.12,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 4110016885,
        "solutions": [[{
          "uid": "L023-01",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L023-02",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L023-03",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L023-04",
          "rotation": 1,
          "anchor": [6, 2]
        }, {
          "uid": "L023-05",
          "rotation": 1,
          "anchor": [3, 3]
        }, {
          "uid": "L023-06",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L023-07",
          "rotation": 3,
          "anchor": [3, 4]
        }, {
          "uid": "L023-08",
          "rotation": 1,
          "anchor": [6, 0]
        }, {
          "uid": "L023-09",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L023-10",
          "rotation": 0,
          "anchor": [0, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 32,
          "nodes": 3110,
          "solutionCount": 32,
          "shapeComplexity": 1.9,
          "holeRatio": 0.23809523809523814
        }
      }, {
        "id": "L024",
        "chapter": 3,
        "rows": 6,
        "cols": 6,
        "mask": ["......", "......", "......", ".....#", "...#..", "......"],
        "animals": [{
          "uid": "L024-01",
          "animalId": "A09"
        }, {
          "uid": "L024-02",
          "animalId": "A09"
        }, {
          "uid": "L024-03",
          "animalId": "A10"
        }, {
          "uid": "L024-04",
          "animalId": "A10"
        }, {
          "uid": "L024-05",
          "animalId": "A10"
        }, {
          "uid": "L024-06",
          "animalId": "A11"
        }, {
          "uid": "L024-07",
          "animalId": "A12"
        }, {
          "uid": "L024-08",
          "animalId": "A12"
        }, {
          "uid": "L024-09",
          "animalId": "A01"
        }, {
          "uid": "L024-10",
          "animalId": "A01"
        }],
        "timeLimit": 59,
        "parTime": 33,
        "difficulty": 4.212,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1298812454,
        "solutions": [[{
          "uid": "L024-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L024-02",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L024-03",
          "rotation": 1,
          "anchor": [4, 1]
        }, {
          "uid": "L024-04",
          "rotation": 0,
          "anchor": [2, 5]
        }, {
          "uid": "L024-05",
          "rotation": 1,
          "anchor": [3, 0]
        }, {
          "uid": "L024-06",
          "rotation": 2,
          "anchor": [4, 0]
        }, {
          "uid": "L024-07",
          "rotation": 1,
          "anchor": [1, 1]
        }, {
          "uid": "L024-08",
          "rotation": 3,
          "anchor": [0, 2]
        }, {
          "uid": "L024-09",
          "rotation": 0,
          "anchor": [5, 4]
        }, {
          "uid": "L024-10",
          "rotation": 0,
          "anchor": [0, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 34,
          "nodes": 5838,
          "solutionCount": 32,
          "shapeComplexity": 2.2,
          "holeRatio": 0.05555555555555558
        }
      }, {
        "id": "L025",
        "chapter": 3,
        "rows": 6,
        "cols": 7,
        "mask": [".......", "...#.##", ".......", ".......", "..#...#", "......."],
        "animals": [{
          "uid": "L025-01",
          "animalId": "A08"
        }, {
          "uid": "L025-02",
          "animalId": "A08"
        }, {
          "uid": "L025-03",
          "animalId": "A09"
        }, {
          "uid": "L025-04",
          "animalId": "A10"
        }, {
          "uid": "L025-05",
          "animalId": "A10"
        }, {
          "uid": "L025-06",
          "animalId": "A12"
        }, {
          "uid": "L025-07",
          "animalId": "A12"
        }, {
          "uid": "L025-08",
          "animalId": "A06"
        }, {
          "uid": "L025-09",
          "animalId": "A06"
        }, {
          "uid": "L025-10",
          "animalId": "A07"
        }],
        "timeLimit": 63,
        "parTime": 35,
        "difficulty": 4.282,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1167094889,
        "solutions": [[{
          "uid": "L025-01",
          "rotation": 0,
          "anchor": [5, 2]
        }, {
          "uid": "L025-02",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L025-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L025-04",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L025-05",
          "rotation": 1,
          "anchor": [4, 1]
        }, {
          "uid": "L025-06",
          "rotation": 2,
          "anchor": [4, 4]
        }, {
          "uid": "L025-07",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L025-08",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L025-09",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L025-10",
          "rotation": 1,
          "anchor": [0, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 37,
          "nodes": 3929,
          "solutionCount": 32,
          "shapeComplexity": 2.3,
          "holeRatio": 0.11904761904761907
        }
      }, {
        "id": "L026",
        "chapter": 3,
        "rows": 7,
        "cols": 6,
        "mask": ["..#...", ".....#", "......", "#.....", "......", "......", "....##"],
        "animals": [{
          "uid": "L026-01",
          "animalId": "A08"
        }, {
          "uid": "L026-02",
          "animalId": "A08"
        }, {
          "uid": "L026-03",
          "animalId": "A09"
        }, {
          "uid": "L026-04",
          "animalId": "A09"
        }, {
          "uid": "L026-05",
          "animalId": "A09"
        }, {
          "uid": "L026-06",
          "animalId": "A10"
        }, {
          "uid": "L026-07",
          "animalId": "A10"
        }, {
          "uid": "L026-08",
          "animalId": "A06"
        }, {
          "uid": "L026-09",
          "animalId": "A07"
        }, {
          "uid": "L026-10",
          "animalId": "A01"
        }, {
          "uid": "L026-11",
          "animalId": "A01"
        }, {
          "uid": "L026-12",
          "animalId": "A01"
        }],
        "timeLimit": 63,
        "parTime": 35,
        "difficulty": 4.369,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 740771541,
        "solutions": [[{
          "uid": "L026-01",
          "rotation": 0,
          "anchor": [4, 4]
        }, {
          "uid": "L026-02",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L026-03",
          "rotation": 1,
          "anchor": [4, 1]
        }, {
          "uid": "L026-04",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L026-05",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L026-06",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L026-07",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L026-08",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L026-09",
          "rotation": 1,
          "anchor": [0, 5]
        }, {
          "uid": "L026-10",
          "rotation": 0,
          "anchor": [4, 3]
        }, {
          "uid": "L026-11",
          "rotation": 0,
          "anchor": [5, 0]
        }, {
          "uid": "L026-12",
          "rotation": 0,
          "anchor": [3, 6]
        }]],
        "difficultyFeatures": {
          "terrainCells": 37,
          "nodes": 8820,
          "solutionCount": 32,
          "shapeComplexity": 2,
          "holeRatio": 0.11904761904761907
        }
      }, {
        "id": "L027",
        "chapter": 3,
        "rows": 7,
        "cols": 7,
        "mask": ["#.#...#", "......#", ".......", ".......", "....#..", ".......", "#####.."],
        "animals": [{
          "uid": "L027-01",
          "animalId": "A08"
        }, {
          "uid": "L027-02",
          "animalId": "A09"
        }, {
          "uid": "L027-03",
          "animalId": "A09"
        }, {
          "uid": "L027-04",
          "animalId": "A09"
        }, {
          "uid": "L027-05",
          "animalId": "A09"
        }, {
          "uid": "L027-06",
          "animalId": "A10"
        }, {
          "uid": "L027-07",
          "animalId": "A10"
        }, {
          "uid": "L027-08",
          "animalId": "A12"
        }, {
          "uid": "L027-09",
          "animalId": "A12"
        }, {
          "uid": "L027-10",
          "animalId": "A06"
        }],
        "timeLimit": 67,
        "parTime": 37,
        "difficulty": 4.474,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3507799368,
        "solutions": [[{
          "uid": "L027-01",
          "rotation": 0,
          "anchor": [2, 3]
        }, {
          "uid": "L027-02",
          "rotation": 1,
          "anchor": [5, 1]
        }, {
          "uid": "L027-03",
          "rotation": 1,
          "anchor": [3, 1]
        }, {
          "uid": "L027-04",
          "rotation": 1,
          "anchor": [0, 1]
        }, {
          "uid": "L027-05",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L027-06",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L027-07",
          "rotation": 1,
          "anchor": [5, 3]
        }, {
          "uid": "L027-08",
          "rotation": 3,
          "anchor": [0, 3]
        }, {
          "uid": "L027-09",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L027-10",
          "rotation": 1,
          "anchor": [6, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 39,
          "nodes": 3731,
          "solutionCount": 32,
          "shapeComplexity": 2.6,
          "holeRatio": 0.20408163265306123
        }
      }, {
        "id": "L028",
        "chapter": 3,
        "rows": 7,
        "cols": 7,
        "mask": [".....#.", ".......", "#......", "..#....", ".......", ".#.....", "#..#..."],
        "animals": [{
          "uid": "L028-01",
          "animalId": "A08"
        }, {
          "uid": "L028-02",
          "animalId": "A09"
        }, {
          "uid": "L028-03",
          "animalId": "A09"
        }, {
          "uid": "L028-04",
          "animalId": "A09"
        }, {
          "uid": "L028-05",
          "animalId": "A10"
        }, {
          "uid": "L028-06",
          "animalId": "A10"
        }, {
          "uid": "L028-07",
          "animalId": "A11"
        }, {
          "uid": "L028-08",
          "animalId": "A11"
        }, {
          "uid": "L028-09",
          "animalId": "A11"
        }, {
          "uid": "L028-10",
          "animalId": "A12"
        }, {
          "uid": "L028-11",
          "animalId": "A06"
        }],
        "timeLimit": 74,
        "parTime": 41,
        "difficulty": 4.537,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 281884391,
        "solutions": [[{
          "uid": "L028-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L028-02",
          "rotation": 1,
          "anchor": [4, 1]
        }, {
          "uid": "L028-03",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L028-04",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L028-05",
          "rotation": 1,
          "anchor": [3, 1]
        }, {
          "uid": "L028-06",
          "rotation": 1,
          "anchor": [4, 3]
        }, {
          "uid": "L028-07",
          "rotation": 1,
          "anchor": [0, 4]
        }, {
          "uid": "L028-08",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L028-09",
          "rotation": 0,
          "anchor": [5, 4]
        }, {
          "uid": "L028-10",
          "rotation": 1,
          "anchor": [5, 0]
        }, {
          "uid": "L028-11",
          "rotation": 1,
          "anchor": [6, 3]
        }]],
        "difficultyFeatures": {
          "terrainCells": 43,
          "nodes": 6364,
          "solutionCount": 32,
          "shapeComplexity": 2.3636363636363638,
          "holeRatio": 0.12244897959183676
        }
      }, {
        "id": "L029",
        "chapter": 3,
        "rows": 7,
        "cols": 8,
        "mask": ["#....#..", "........", "....#...", "#....##.", "........", "...##...", "#.....#."],
        "animals": [{
          "uid": "L029-01",
          "animalId": "A08"
        }, {
          "uid": "L029-02",
          "animalId": "A08"
        }, {
          "uid": "L029-03",
          "animalId": "A09"
        }, {
          "uid": "L029-04",
          "animalId": "A09"
        }, {
          "uid": "L029-05",
          "animalId": "A10"
        }, {
          "uid": "L029-06",
          "animalId": "A10"
        }, {
          "uid": "L029-07",
          "animalId": "A10"
        }, {
          "uid": "L029-08",
          "animalId": "A10"
        }, {
          "uid": "L029-09",
          "animalId": "A11"
        }, {
          "uid": "L029-10",
          "animalId": "A12"
        }, {
          "uid": "L029-11",
          "animalId": "A06"
        }, {
          "uid": "L029-12",
          "animalId": "A07"
        }],
        "timeLimit": 77,
        "parTime": 43,
        "difficulty": 4.59,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1012009363,
        "solutions": [[{
          "uid": "L029-01",
          "rotation": 0,
          "anchor": [5, 1]
        }, {
          "uid": "L029-02",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L029-03",
          "rotation": 1,
          "anchor": [6, 4]
        }, {
          "uid": "L029-04",
          "rotation": 1,
          "anchor": [0, 1]
        }, {
          "uid": "L029-05",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L029-06",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L029-07",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L029-08",
          "rotation": 0,
          "anchor": [1, 6]
        }, {
          "uid": "L029-09",
          "rotation": 2,
          "anchor": [4, 4]
        }, {
          "uid": "L029-10",
          "rotation": 3,
          "anchor": [3, 2]
        }, {
          "uid": "L029-11",
          "rotation": 1,
          "anchor": [7, 2]
        }, {
          "uid": "L029-12",
          "rotation": 2,
          "anchor": [6, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 46,
          "nodes": 5389,
          "solutionCount": 32,
          "shapeComplexity": 2.25,
          "holeRatio": 0.1785714285714286
        }
      }, {
        "id": "L030",
        "chapter": 3,
        "rows": 8,
        "cols": 8,
        "mask": ["#.......", "..##....", ".......#", "#..##..#", "#......#", "#......#", "#.......", "##.....#"],
        "animals": [{
          "uid": "L030-01",
          "animalId": "A08"
        }, {
          "uid": "L030-02",
          "animalId": "A08"
        }, {
          "uid": "L030-03",
          "animalId": "A08"
        }, {
          "uid": "L030-04",
          "animalId": "A08"
        }, {
          "uid": "L030-05",
          "animalId": "A09"
        }, {
          "uid": "L030-06",
          "animalId": "A09"
        }, {
          "uid": "L030-07",
          "animalId": "A10"
        }, {
          "uid": "L030-08",
          "animalId": "A10"
        }, {
          "uid": "L030-09",
          "animalId": "A10"
        }, {
          "uid": "L030-10",
          "animalId": "A11"
        }, {
          "uid": "L030-11",
          "animalId": "A11"
        }, {
          "uid": "L030-12",
          "animalId": "A12"
        }],
        "timeLimit": 81,
        "parTime": 45,
        "difficulty": 4.651,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 591488196,
        "solutions": [[{
          "uid": "L030-01",
          "rotation": 0,
          "anchor": [6, 0]
        }, {
          "uid": "L030-02",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L030-03",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L030-04",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L030-05",
          "rotation": 0,
          "anchor": [5, 6]
        }, {
          "uid": "L030-06",
          "rotation": 1,
          "anchor": [3, 4]
        }, {
          "uid": "L030-07",
          "rotation": 1,
          "anchor": [5, 0]
        }, {
          "uid": "L030-08",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L030-09",
          "rotation": 1,
          "anchor": [6, 2]
        }, {
          "uid": "L030-10",
          "rotation": 3,
          "anchor": [2, 1]
        }, {
          "uid": "L030-11",
          "rotation": 2,
          "anchor": [4, 4]
        }, {
          "uid": "L030-12",
          "rotation": 2,
          "anchor": [2, 6]
        }]],
        "difficultyFeatures": {
          "terrainCells": 48,
          "nodes": 4266,
          "solutionCount": 32,
          "shapeComplexity": 2.25,
          "holeRatio": 0.25
        }
      }, {
        "id": "L031",
        "chapter": 4,
        "rows": 8,
        "cols": 8,
        "mask": ["##...#.#", ".#......", ".#......", ".....#..", ".....###", "#.#.....", ".......#", "..##...#"],
        "animals": [{
          "uid": "L031-01",
          "animalId": "A16"
        }, {
          "uid": "L031-02",
          "animalId": "A17"
        }, {
          "uid": "L031-03",
          "animalId": "A17"
        }, {
          "uid": "L031-04",
          "animalId": "A17"
        }, {
          "uid": "L031-05",
          "animalId": "A18"
        }, {
          "uid": "L031-06",
          "animalId": "A18"
        }, {
          "uid": "L031-07",
          "animalId": "A09"
        }, {
          "uid": "L031-08",
          "animalId": "A09"
        }, {
          "uid": "L031-09",
          "animalId": "A11"
        }, {
          "uid": "L031-10",
          "animalId": "A06"
        }, {
          "uid": "L031-11",
          "animalId": "A01"
        }, {
          "uid": "L031-12",
          "animalId": "A01"
        }, {
          "uid": "L031-13",
          "animalId": "A01"
        }],
        "timeLimit": 81,
        "parTime": 45,
        "difficulty": 4.737,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3812292498,
        "solutions": [[{
          "uid": "L031-01",
          "rotation": 2,
          "anchor": [0, 5]
        }, {
          "uid": "L031-02",
          "rotation": 0,
          "anchor": [3, 5]
        }, {
          "uid": "L031-03",
          "rotation": 0,
          "anchor": [2, 6]
        }, {
          "uid": "L031-04",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L031-05",
          "rotation": 3,
          "anchor": [2, 1]
        }, {
          "uid": "L031-06",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L031-07",
          "rotation": 1,
          "anchor": [5, 1]
        }, {
          "uid": "L031-08",
          "rotation": 1,
          "anchor": [6, 0]
        }, {
          "uid": "L031-09",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L031-10",
          "rotation": 0,
          "anchor": [4, 7]
        }, {
          "uid": "L031-11",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L031-12",
          "rotation": 0,
          "anchor": [7, 3]
        }, {
          "uid": "L031-13",
          "rotation": 0,
          "anchor": [3, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 48,
          "nodes": 2972,
          "solutionCount": 32,
          "shapeComplexity": 2.8461538461538463,
          "holeRatio": 0.25
        }
      }, {
        "id": "L032",
        "chapter": 4,
        "rows": 8,
        "cols": 8,
        "mask": ["...#####", "........", "........", "#...#.#.", "........", "...##...", "#....#..", "#......."],
        "animals": [{
          "uid": "L032-01",
          "animalId": "A14"
        }, {
          "uid": "L032-02",
          "animalId": "A14"
        }, {
          "uid": "L032-03",
          "animalId": "A14"
        }, {
          "uid": "L032-04",
          "animalId": "A16"
        }, {
          "uid": "L032-05",
          "animalId": "A08"
        }, {
          "uid": "L032-06",
          "animalId": "A08"
        }, {
          "uid": "L032-07",
          "animalId": "A10"
        }, {
          "uid": "L032-08",
          "animalId": "A10"
        }, {
          "uid": "L032-09",
          "animalId": "A11"
        }, {
          "uid": "L032-10",
          "animalId": "A11"
        }, {
          "uid": "L032-11",
          "animalId": "A12"
        }, {
          "uid": "L032-12",
          "animalId": "A01"
        }, {
          "uid": "L032-13",
          "animalId": "A01"
        }, {
          "uid": "L032-14",
          "animalId": "A01"
        }],
        "timeLimit": 86,
        "parTime": 48,
        "difficulty": 4.818,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2444178817,
        "solutions": [[{
          "uid": "L032-01",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L032-02",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L032-03",
          "rotation": 0,
          "anchor": [4, 3]
        }, {
          "uid": "L032-04",
          "rotation": 2,
          "anchor": [2, 2]
        }, {
          "uid": "L032-05",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L032-06",
          "rotation": 0,
          "anchor": [6, 5]
        }, {
          "uid": "L032-07",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L032-08",
          "rotation": 1,
          "anchor": [7, 1]
        }, {
          "uid": "L032-09",
          "rotation": 3,
          "anchor": [4, 1]
        }, {
          "uid": "L032-10",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L032-11",
          "rotation": 2,
          "anchor": [3, 6]
        }, {
          "uid": "L032-12",
          "rotation": 0,
          "anchor": [6, 7]
        }, {
          "uid": "L032-13",
          "rotation": 0,
          "anchor": [1, 7]
        }, {
          "uid": "L032-14",
          "rotation": 0,
          "anchor": [7, 7]
        }]],
        "difficultyFeatures": {
          "terrainCells": 51,
          "nodes": 6703,
          "solutionCount": 32,
          "shapeComplexity": 2.4285714285714284,
          "holeRatio": 0.203125
        }
      }, {
        "id": "L033",
        "chapter": 4,
        "rows": 8,
        "cols": 9,
        "mask": [".#....#.#", "..#......", ".#....#.#", "........#", ".#..#...#", ".....#..#", "#........", "..##..#.#"],
        "animals": [{
          "uid": "L033-01",
          "animalId": "A14"
        }, {
          "uid": "L033-02",
          "animalId": "A14"
        }, {
          "uid": "L033-03",
          "animalId": "A14"
        }, {
          "uid": "L033-04",
          "animalId": "A16"
        }, {
          "uid": "L033-05",
          "animalId": "A09"
        }, {
          "uid": "L033-06",
          "animalId": "A10"
        }, {
          "uid": "L033-07",
          "animalId": "A11"
        }, {
          "uid": "L033-08",
          "animalId": "A12"
        }, {
          "uid": "L033-09",
          "animalId": "A12"
        }, {
          "uid": "L033-10",
          "animalId": "A12"
        }, {
          "uid": "L033-11",
          "animalId": "A12"
        }, {
          "uid": "L033-12",
          "animalId": "A07"
        }, {
          "uid": "L033-13",
          "animalId": "A04"
        }, {
          "uid": "L033-14",
          "animalId": "A01"
        }],
        "timeLimit": 92,
        "parTime": 51,
        "difficulty": 4.9,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3606921270,
        "solutions": [[{
          "uid": "L033-01",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L033-02",
          "rotation": 0,
          "anchor": [5, 3]
        }, {
          "uid": "L033-03",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L033-04",
          "rotation": 1,
          "anchor": [3, 2]
        }, {
          "uid": "L033-05",
          "rotation": 0,
          "anchor": [0, 6]
        }, {
          "uid": "L033-06",
          "rotation": 1,
          "anchor": [7, 0]
        }, {
          "uid": "L033-07",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L033-08",
          "rotation": 2,
          "anchor": [4, 0]
        }, {
          "uid": "L033-09",
          "rotation": 3,
          "anchor": [0, 0]
        }, {
          "uid": "L033-10",
          "rotation": 3,
          "anchor": [7, 5]
        }, {
          "uid": "L033-11",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L033-12",
          "rotation": 1,
          "anchor": [5, 6]
        }, {
          "uid": "L033-13",
          "rotation": 1,
          "anchor": [4, 6]
        }, {
          "uid": "L033-14",
          "rotation": 0,
          "anchor": [8, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 54,
          "nodes": 3679,
          "solutionCount": 32,
          "shapeComplexity": 2.7857142857142856,
          "holeRatio": 0.25
        }
      }, {
        "id": "L034",
        "chapter": 4,
        "rows": 9,
        "cols": 8,
        "mask": ["#.#.....", "........", "......#.", "...##.#.", "#.......", "..#.....", "......#.", "........", "..#####."],
        "animals": [{
          "uid": "L034-01",
          "animalId": "A14"
        }, {
          "uid": "L034-02",
          "animalId": "A16"
        }, {
          "uid": "L034-03",
          "animalId": "A16"
        }, {
          "uid": "L034-04",
          "animalId": "A17"
        }, {
          "uid": "L034-05",
          "animalId": "A17"
        }, {
          "uid": "L034-06",
          "animalId": "A18"
        }, {
          "uid": "L034-07",
          "animalId": "A18"
        }, {
          "uid": "L034-08",
          "animalId": "A08"
        }, {
          "uid": "L034-09",
          "animalId": "A08"
        }, {
          "uid": "L034-10",
          "animalId": "A09"
        }, {
          "uid": "L034-11",
          "animalId": "A11"
        }, {
          "uid": "L034-12",
          "animalId": "A11"
        }, {
          "uid": "L034-13",
          "animalId": "A04"
        }, {
          "uid": "L034-14",
          "animalId": "A01"
        }],
        "timeLimit": 97,
        "parTime": 54,
        "difficulty": 5.003,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 99633531,
        "solutions": [[{
          "uid": "L034-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L034-02",
          "rotation": 3,
          "anchor": [3, 5]
        }, {
          "uid": "L034-03",
          "rotation": 3,
          "anchor": [0, 5]
        }, {
          "uid": "L034-04",
          "rotation": 0,
          "anchor": [2, 7]
        }, {
          "uid": "L034-05",
          "rotation": 1,
          "anchor": [7, 4]
        }, {
          "uid": "L034-06",
          "rotation": 3,
          "anchor": [3, 2]
        }, {
          "uid": "L034-07",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L034-08",
          "rotation": 0,
          "anchor": [0, 7]
        }, {
          "uid": "L034-09",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L034-10",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L034-11",
          "rotation": 2,
          "anchor": [6, 1]
        }, {
          "uid": "L034-12",
          "rotation": 1,
          "anchor": [5, 0]
        }, {
          "uid": "L034-13",
          "rotation": 1,
          "anchor": [6, 4]
        }, {
          "uid": "L034-14",
          "rotation": 0,
          "anchor": [5, 5]
        }]],
        "difficultyFeatures": {
          "terrainCells": 58,
          "nodes": 4143,
          "solutionCount": 32,
          "shapeComplexity": 2.9285714285714284,
          "holeRatio": 0.19444444444444442
        }
      }, {
        "id": "L035",
        "chapter": 4,
        "rows": 9,
        "cols": 8,
        "mask": ["#..#...#", ".....#.#", "#......#", "....#...", "........", "........", "..#....#", ".....#.#", ".#.....#"],
        "animals": [{
          "uid": "L035-01",
          "animalId": "A15"
        }, {
          "uid": "L035-02",
          "animalId": "A15"
        }, {
          "uid": "L035-03",
          "animalId": "A16"
        }, {
          "uid": "L035-04",
          "animalId": "A18"
        }, {
          "uid": "L035-05",
          "animalId": "A18"
        }, {
          "uid": "L035-06",
          "animalId": "A09"
        }, {
          "uid": "L035-07",
          "animalId": "A09"
        }, {
          "uid": "L035-08",
          "animalId": "A10"
        }, {
          "uid": "L035-09",
          "animalId": "A10"
        }, {
          "uid": "L035-10",
          "animalId": "A11"
        }, {
          "uid": "L035-11",
          "animalId": "A12"
        }, {
          "uid": "L035-12",
          "animalId": "A12"
        }, {
          "uid": "L035-13",
          "animalId": "A04"
        }, {
          "uid": "L035-14",
          "animalId": "A04"
        }, {
          "uid": "L035-15",
          "animalId": "A01"
        }],
        "timeLimit": 97,
        "parTime": 54,
        "difficulty": 5.266,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2357461294,
        "solutions": [[{
          "uid": "L035-01",
          "rotation": 1,
          "anchor": [2, 1]
        }, {
          "uid": "L035-02",
          "rotation": 2,
          "anchor": [5, 3]
        }, {
          "uid": "L035-03",
          "rotation": 3,
          "anchor": [3, 4]
        }, {
          "uid": "L035-04",
          "rotation": 1,
          "anchor": [3, 6]
        }, {
          "uid": "L035-05",
          "rotation": 2,
          "anchor": [4, 0]
        }, {
          "uid": "L035-06",
          "rotation": 1,
          "anchor": [1, 6]
        }, {
          "uid": "L035-07",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L035-08",
          "rotation": 1,
          "anchor": [1, 2]
        }, {
          "uid": "L035-09",
          "rotation": 1,
          "anchor": [0, 5]
        }, {
          "uid": "L035-10",
          "rotation": 3,
          "anchor": [4, 7]
        }, {
          "uid": "L035-11",
          "rotation": 2,
          "anchor": [3, 1]
        }, {
          "uid": "L035-12",
          "rotation": 3,
          "anchor": [6, 4]
        }, {
          "uid": "L035-13",
          "rotation": 1,
          "anchor": [2, 4]
        }, {
          "uid": "L035-14",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L035-15",
          "rotation": 0,
          "anchor": [4, 7]
        }]],
        "difficultyFeatures": {
          "terrainCells": 58,
          "nodes": 18885,
          "solutionCount": 32,
          "shapeComplexity": 2.7333333333333334,
          "holeRatio": 0.19444444444444442
        }
      }, {
        "id": "L036",
        "chapter": 4,
        "rows": 9,
        "cols": 8,
        "mask": ["........", "....#...", "....#...", "....#...", "........", "#.......", "...#....", "........", "###....."],
        "animals": [{
          "uid": "L036-01",
          "animalId": "A15"
        }, {
          "uid": "L036-02",
          "animalId": "A17"
        }, {
          "uid": "L036-03",
          "animalId": "A17"
        }, {
          "uid": "L036-04",
          "animalId": "A18"
        }, {
          "uid": "L036-05",
          "animalId": "A18"
        }, {
          "uid": "L036-06",
          "animalId": "A18"
        }, {
          "uid": "L036-07",
          "animalId": "A18"
        }, {
          "uid": "L036-08",
          "animalId": "A08"
        }, {
          "uid": "L036-09",
          "animalId": "A08"
        }, {
          "uid": "L036-10",
          "animalId": "A09"
        }, {
          "uid": "L036-11",
          "animalId": "A09"
        }, {
          "uid": "L036-12",
          "animalId": "A10"
        }, {
          "uid": "L036-13",
          "animalId": "A12"
        }, {
          "uid": "L036-14",
          "animalId": "A07"
        }, {
          "uid": "L036-15",
          "animalId": "A04"
        }],
        "timeLimit": 108,
        "parTime": 60,
        "difficulty": 5.348,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 445042479,
        "solutions": [[{
          "uid": "L036-01",
          "rotation": 0,
          "anchor": [4, 6]
        }, {
          "uid": "L036-02",
          "rotation": 1,
          "anchor": [7, 3]
        }, {
          "uid": "L036-03",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L036-04",
          "rotation": 2,
          "anchor": [1, 1]
        }, {
          "uid": "L036-05",
          "rotation": 2,
          "anchor": [3, 0]
        }, {
          "uid": "L036-06",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L036-07",
          "rotation": 1,
          "anchor": [1, 5]
        }, {
          "uid": "L036-08",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L036-09",
          "rotation": 0,
          "anchor": [6, 0]
        }, {
          "uid": "L036-10",
          "rotation": 0,
          "anchor": [5, 2]
        }, {
          "uid": "L036-11",
          "rotation": 1,
          "anchor": [2, 6]
        }, {
          "uid": "L036-12",
          "rotation": 0,
          "anchor": [4, 8]
        }, {
          "uid": "L036-13",
          "rotation": 0,
          "anchor": [4, 5]
        }, {
          "uid": "L036-14",
          "rotation": 2,
          "anchor": [1, 2]
        }, {
          "uid": "L036-15",
          "rotation": 1,
          "anchor": [0, 6]
        }]],
        "difficultyFeatures": {
          "terrainCells": 64,
          "nodes": 13620,
          "solutionCount": 32,
          "shapeComplexity": 3.066666666666667,
          "holeRatio": 0.11111111111111116
        }
      }, {
        "id": "L037",
        "chapter": 4,
        "rows": 8,
        "cols": 9,
        "mask": [".........", ".........", ".........", ".........", "......#..", "..#.....#", ".........", "#.#..#..."],
        "animals": [{
          "uid": "L037-01",
          "animalId": "A14"
        }, {
          "uid": "L037-02",
          "animalId": "A15"
        }, {
          "uid": "L037-03",
          "animalId": "A15"
        }, {
          "uid": "L037-04",
          "animalId": "A15"
        }, {
          "uid": "L037-05",
          "animalId": "A16"
        }, {
          "uid": "L037-06",
          "animalId": "A18"
        }, {
          "uid": "L037-07",
          "animalId": "A18"
        }, {
          "uid": "L037-08",
          "animalId": "A08"
        }, {
          "uid": "L037-09",
          "animalId": "A08"
        }, {
          "uid": "L037-10",
          "animalId": "A11"
        }, {
          "uid": "L037-11",
          "animalId": "A11"
        }, {
          "uid": "L037-12",
          "animalId": "A12"
        }, {
          "uid": "L037-13",
          "animalId": "A12"
        }, {
          "uid": "L037-14",
          "animalId": "A07"
        }, {
          "uid": "L037-15",
          "animalId": "A04"
        }, {
          "uid": "L037-16",
          "animalId": "A01"
        }, {
          "uid": "L037-17",
          "animalId": "A01"
        }],
        "timeLimit": 110,
        "parTime": 61,
        "difficulty": 5.406,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3054700162,
        "solutions": [[{
          "uid": "L037-01",
          "rotation": 0,
          "anchor": [0, 5]
        }, {
          "uid": "L037-02",
          "rotation": 2,
          "anchor": [3, 2]
        }, {
          "uid": "L037-03",
          "rotation": 3,
          "anchor": [6, 3]
        }, {
          "uid": "L037-04",
          "rotation": 2,
          "anchor": [4, 6]
        }, {
          "uid": "L037-05",
          "rotation": 3,
          "anchor": [1, 0]
        }, {
          "uid": "L037-06",
          "rotation": 1,
          "anchor": [3, 5]
        }, {
          "uid": "L037-07",
          "rotation": 3,
          "anchor": [0, 2]
        }, {
          "uid": "L037-08",
          "rotation": 0,
          "anchor": [7, 6]
        }, {
          "uid": "L037-09",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L037-10",
          "rotation": 2,
          "anchor": [7, 2]
        }, {
          "uid": "L037-11",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L037-12",
          "rotation": 2,
          "anchor": [3, 3]
        }, {
          "uid": "L037-13",
          "rotation": 3,
          "anchor": [6, 0]
        }, {
          "uid": "L037-14",
          "rotation": 2,
          "anchor": [7, 0]
        }, {
          "uid": "L037-15",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L037-16",
          "rotation": 0,
          "anchor": [0, 5]
        }, {
          "uid": "L037-17",
          "rotation": 0,
          "anchor": [3, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 66,
          "nodes": 24283,
          "solutionCount": 32,
          "shapeComplexity": 2.764705882352941,
          "holeRatio": 0.08333333333333337
        }
      }, {
        "id": "L038",
        "chapter": 4,
        "rows": 10,
        "cols": 9,
        "mask": [".##....##", "...##....", "........#", "........#", "........#", "#.#.....#", "..#...###", ".##.....#", ".........", "##......#"],
        "animals": [{
          "uid": "L038-01",
          "animalId": "A15"
        }, {
          "uid": "L038-02",
          "animalId": "A15"
        }, {
          "uid": "L038-03",
          "animalId": "A17"
        }, {
          "uid": "L038-04",
          "animalId": "A17"
        }, {
          "uid": "L038-05",
          "animalId": "A18"
        }, {
          "uid": "L038-06",
          "animalId": "A18"
        }, {
          "uid": "L038-07",
          "animalId": "A18"
        }, {
          "uid": "L038-08",
          "animalId": "A09"
        }, {
          "uid": "L038-09",
          "animalId": "A10"
        }, {
          "uid": "L038-10",
          "animalId": "A11"
        }, {
          "uid": "L038-11",
          "animalId": "A11"
        }, {
          "uid": "L038-12",
          "animalId": "A12"
        }, {
          "uid": "L038-13",
          "animalId": "A12"
        }, {
          "uid": "L038-14",
          "animalId": "A06"
        }, {
          "uid": "L038-15",
          "animalId": "A07"
        }, {
          "uid": "L038-16",
          "animalId": "A04"
        }, {
          "uid": "L038-17",
          "animalId": "A01"
        }],
        "timeLimit": 113,
        "parTime": 63,
        "difficulty": 5.467,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 207113862,
        "solutions": [[{
          "uid": "L038-01",
          "rotation": 0,
          "anchor": [3, 5]
        }, {
          "uid": "L038-02",
          "rotation": 3,
          "anchor": [6, 3]
        }, {
          "uid": "L038-03",
          "rotation": 0,
          "anchor": [4, 8]
        }, {
          "uid": "L038-04",
          "rotation": 0,
          "anchor": [3, 7]
        }, {
          "uid": "L038-05",
          "rotation": 1,
          "anchor": [1, 4]
        }, {
          "uid": "L038-06",
          "rotation": 3,
          "anchor": [3, 1]
        }, {
          "uid": "L038-07",
          "rotation": 0,
          "anchor": [0, 6]
        }, {
          "uid": "L038-08",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L038-09",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L038-10",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L038-11",
          "rotation": 1,
          "anchor": [4, 4]
        }, {
          "uid": "L038-12",
          "rotation": 0,
          "anchor": [6, 1]
        }, {
          "uid": "L038-13",
          "rotation": 2,
          "anchor": [2, 8]
        }, {
          "uid": "L038-14",
          "rotation": 0,
          "anchor": [5, 9]
        }, {
          "uid": "L038-15",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L038-16",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L038-17",
          "rotation": 0,
          "anchor": [6, 2]
        }]],
        "difficultyFeatures": {
          "terrainCells": 68,
          "nodes": 11201,
          "solutionCount": 32,
          "shapeComplexity": 2.8823529411764706,
          "holeRatio": 0.24444444444444446
        }
      }, {
        "id": "L039",
        "chapter": 4,
        "rows": 9,
        "cols": 10,
        "mask": ["....#....#", "..#.#.....", "..#.....#.", "#.....#.#.", ".....##.#.", "..........", "..........", "#.........", "#####....."],
        "animals": [{
          "uid": "L039-01",
          "animalId": "A15"
        }, {
          "uid": "L039-02",
          "animalId": "A16"
        }, {
          "uid": "L039-03",
          "animalId": "A17"
        }, {
          "uid": "L039-04",
          "animalId": "A17"
        }, {
          "uid": "L039-05",
          "animalId": "A17"
        }, {
          "uid": "L039-06",
          "animalId": "A18"
        }, {
          "uid": "L039-07",
          "animalId": "A18"
        }, {
          "uid": "L039-08",
          "animalId": "A08"
        }, {
          "uid": "L039-09",
          "animalId": "A08"
        }, {
          "uid": "L039-10",
          "animalId": "A09"
        }, {
          "uid": "L039-11",
          "animalId": "A10"
        }, {
          "uid": "L039-12",
          "animalId": "A10"
        }, {
          "uid": "L039-13",
          "animalId": "A11"
        }, {
          "uid": "L039-14",
          "animalId": "A11"
        }, {
          "uid": "L039-15",
          "animalId": "A11"
        }, {
          "uid": "L039-16",
          "animalId": "A06"
        }, {
          "uid": "L039-17",
          "animalId": "A01"
        }, {
          "uid": "L039-18",
          "animalId": "A01"
        }],
        "timeLimit": 121,
        "parTime": 67,
        "difficulty": 5.635,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3655909290,
        "solutions": [[{
          "uid": "L039-01",
          "rotation": 1,
          "anchor": [3, 4]
        }, {
          "uid": "L039-02",
          "rotation": 0,
          "anchor": [5, 1]
        }, {
          "uid": "L039-03",
          "rotation": 1,
          "anchor": [9, 3]
        }, {
          "uid": "L039-04",
          "rotation": 0,
          "anchor": [4, 5]
        }, {
          "uid": "L039-05",
          "rotation": 1,
          "anchor": [7, 0]
        }, {
          "uid": "L039-06",
          "rotation": 3,
          "anchor": [5, 6]
        }, {
          "uid": "L039-07",
          "rotation": 1,
          "anchor": [0, 4]
        }, {
          "uid": "L039-08",
          "rotation": 0,
          "anchor": [1, 5]
        }, {
          "uid": "L039-09",
          "rotation": 0,
          "anchor": [5, 6]
        }, {
          "uid": "L039-10",
          "rotation": 1,
          "anchor": [8, 0]
        }, {
          "uid": "L039-11",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L039-12",
          "rotation": 0,
          "anchor": [1, 7]
        }, {
          "uid": "L039-13",
          "rotation": 3,
          "anchor": [2, 2]
        }, {
          "uid": "L039-14",
          "rotation": 2,
          "anchor": [2, 0]
        }, {
          "uid": "L039-15",
          "rotation": 0,
          "anchor": [8, 6]
        }, {
          "uid": "L039-16",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L039-17",
          "rotation": 0,
          "anchor": [5, 0]
        }, {
          "uid": "L039-18",
          "rotation": 0,
          "anchor": [6, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 72,
          "nodes": 24361,
          "solutionCount": 32,
          "shapeComplexity": 2.7222222222222223,
          "holeRatio": 0.19999999999999996
        }
      }, {
        "id": "L040",
        "chapter": 4,
        "rows": 10,
        "cols": 10,
        "mask": ["##...###.#", "...#......", "##........", "#..#....#.", "...#......", ".........#", "##.#.....#", "..........", "#...#.....", "###.....##"],
        "animals": [{
          "uid": "L040-01",
          "animalId": "A14"
        }, {
          "uid": "L040-02",
          "animalId": "A14"
        }, {
          "uid": "L040-03",
          "animalId": "A16"
        }, {
          "uid": "L040-04",
          "animalId": "A16"
        }, {
          "uid": "L040-05",
          "animalId": "A16"
        }, {
          "uid": "L040-06",
          "animalId": "A17"
        }, {
          "uid": "L040-07",
          "animalId": "A17"
        }, {
          "uid": "L040-08",
          "animalId": "A17"
        }, {
          "uid": "L040-09",
          "animalId": "A09"
        }, {
          "uid": "L040-10",
          "animalId": "A09"
        }, {
          "uid": "L040-11",
          "animalId": "A09"
        }, {
          "uid": "L040-12",
          "animalId": "A10"
        }, {
          "uid": "L040-13",
          "animalId": "A11"
        }, {
          "uid": "L040-14",
          "animalId": "A12"
        }, {
          "uid": "L040-15",
          "animalId": "A12"
        }, {
          "uid": "L040-16",
          "animalId": "A06"
        }, {
          "uid": "L040-17",
          "animalId": "A07"
        }, {
          "uid": "L040-18",
          "animalId": "A01"
        }],
        "timeLimit": 126,
        "parTime": 70,
        "difficulty": 5.774,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 4277907432,
        "solutions": [[{
          "uid": "L040-01",
          "rotation": 0,
          "anchor": [5, 1]
        }, {
          "uid": "L040-02",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L040-03",
          "rotation": 3,
          "anchor": [6, 5]
        }, {
          "uid": "L040-04",
          "rotation": 0,
          "anchor": [4, 5]
        }, {
          "uid": "L040-05",
          "rotation": 3,
          "anchor": [4, 3]
        }, {
          "uid": "L040-06",
          "rotation": 0,
          "anchor": [5, 8]
        }, {
          "uid": "L040-07",
          "rotation": 0,
          "anchor": [5, 7]
        }, {
          "uid": "L040-08",
          "rotation": 0,
          "anchor": [3, 9]
        }, {
          "uid": "L040-09",
          "rotation": 1,
          "anchor": [7, 3]
        }, {
          "uid": "L040-10",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L040-11",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L040-12",
          "rotation": 0,
          "anchor": [0, 7]
        }, {
          "uid": "L040-13",
          "rotation": 2,
          "anchor": [8, 2]
        }, {
          "uid": "L040-14",
          "rotation": 2,
          "anchor": [7, 0]
        }, {
          "uid": "L040-15",
          "rotation": 3,
          "anchor": [4, 0]
        }, {
          "uid": "L040-16",
          "rotation": 0,
          "anchor": [1, 8]
        }, {
          "uid": "L040-17",
          "rotation": 1,
          "anchor": [0, 4]
        }, {
          "uid": "L040-18",
          "rotation": 0,
          "anchor": [0, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 75,
          "nodes": 16656,
          "solutionCount": 32,
          "shapeComplexity": 3.111111111111111,
          "holeRatio": 0.25
        }
      }, {
        "id": "L041",
        "chapter": 5,
        "rows": 10,
        "cols": 10,
        "mask": ["..........", ".#....#.#.", "####......", "###.......", "....#....#", ".......#.#", "...#...#..", "....#.....", "........#.", "##..##.###"],
        "animals": [{
          "uid": "L041-01",
          "animalId": "A20"
        }, {
          "uid": "L041-02",
          "animalId": "A20"
        }, {
          "uid": "L041-03",
          "animalId": "A19"
        }, {
          "uid": "L041-04",
          "animalId": "A15"
        }, {
          "uid": "L041-05",
          "animalId": "A15"
        }, {
          "uid": "L041-06",
          "animalId": "A15"
        }, {
          "uid": "L041-07",
          "animalId": "A15"
        }, {
          "uid": "L041-08",
          "animalId": "A18"
        }, {
          "uid": "L041-09",
          "animalId": "A10"
        }, {
          "uid": "L041-10",
          "animalId": "A10"
        }, {
          "uid": "L041-11",
          "animalId": "A10"
        }, {
          "uid": "L041-12",
          "animalId": "A12"
        }, {
          "uid": "L041-13",
          "animalId": "A12"
        }, {
          "uid": "L041-14",
          "animalId": "A06"
        }, {
          "uid": "L041-15",
          "animalId": "A04"
        }, {
          "uid": "L041-16",
          "animalId": "A01"
        }, {
          "uid": "L041-17",
          "animalId": "A01"
        }, {
          "uid": "L041-18",
          "animalId": "A01"
        }],
        "timeLimit": 126,
        "parTime": 70,
        "difficulty": 5.858,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2393006178,
        "solutions": [[{
          "uid": "L041-01",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L041-02",
          "rotation": 1,
          "anchor": [1, 7]
        }, {
          "uid": "L041-03",
          "rotation": 1,
          "anchor": [4, 5]
        }, {
          "uid": "L041-04",
          "rotation": 0,
          "anchor": [5, 3]
        }, {
          "uid": "L041-05",
          "rotation": 1,
          "anchor": [5, 0]
        }, {
          "uid": "L041-06",
          "rotation": 3,
          "anchor": [3, 1]
        }, {
          "uid": "L041-07",
          "rotation": 2,
          "anchor": [0, 0]
        }, {
          "uid": "L041-08",
          "rotation": 1,
          "anchor": [7, 0]
        }, {
          "uid": "L041-09",
          "rotation": 0,
          "anchor": [4, 8]
        }, {
          "uid": "L041-10",
          "rotation": 1,
          "anchor": [0, 5]
        }, {
          "uid": "L041-11",
          "rotation": 1,
          "anchor": [8, 3]
        }, {
          "uid": "L041-12",
          "rotation": 1,
          "anchor": [8, 1]
        }, {
          "uid": "L041-13",
          "rotation": 1,
          "anchor": [8, 6]
        }, {
          "uid": "L041-14",
          "rotation": 0,
          "anchor": [5, 7]
        }, {
          "uid": "L041-15",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L041-16",
          "rotation": 0,
          "anchor": [6, 9]
        }, {
          "uid": "L041-17",
          "rotation": 0,
          "anchor": [6, 3]
        }, {
          "uid": "L041-18",
          "rotation": 0,
          "anchor": [0, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 75,
          "nodes": 30974,
          "solutionCount": 32,
          "shapeComplexity": 2.9444444444444446,
          "holeRatio": 0.25
        }
      }, {
        "id": "L042",
        "chapter": 5,
        "rows": 10,
        "cols": 10,
        "mask": [".##.##....", "..#.....#.", "..#..#..##", "....#.....", "..........", ".#....#.#.", ".#........", "........#.", "..........", "###......#"],
        "animals": [{
          "uid": "L042-01",
          "animalId": "A20"
        }, {
          "uid": "L042-02",
          "animalId": "A20"
        }, {
          "uid": "L042-03",
          "animalId": "A19"
        }, {
          "uid": "L042-04",
          "animalId": "A16"
        }, {
          "uid": "L042-05",
          "animalId": "A16"
        }, {
          "uid": "L042-06",
          "animalId": "A16"
        }, {
          "uid": "L042-07",
          "animalId": "A16"
        }, {
          "uid": "L042-08",
          "animalId": "A17"
        }, {
          "uid": "L042-09",
          "animalId": "A08"
        }, {
          "uid": "L042-10",
          "animalId": "A10"
        }, {
          "uid": "L042-11",
          "animalId": "A12"
        }, {
          "uid": "L042-12",
          "animalId": "A12"
        }, {
          "uid": "L042-13",
          "animalId": "A12"
        }, {
          "uid": "L042-14",
          "animalId": "A06"
        }, {
          "uid": "L042-15",
          "animalId": "A06"
        }, {
          "uid": "L042-16",
          "animalId": "A07"
        }, {
          "uid": "L042-17",
          "animalId": "A04"
        }, {
          "uid": "L042-18",
          "animalId": "A01"
        }, {
          "uid": "L042-19",
          "animalId": "A01"
        }],
        "timeLimit": 133,
        "parTime": 74,
        "difficulty": 6.059,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2737297169,
        "solutions": [[{
          "uid": "L042-01",
          "rotation": 3,
          "anchor": [3, 7]
        }, {
          "uid": "L042-02",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L042-03",
          "rotation": 1,
          "anchor": [0, 7]
        }, {
          "uid": "L042-04",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L042-05",
          "rotation": 3,
          "anchor": [6, 7]
        }, {
          "uid": "L042-06",
          "rotation": 0,
          "anchor": [5, 3]
        }, {
          "uid": "L042-07",
          "rotation": 1,
          "anchor": [5, 1]
        }, {
          "uid": "L042-08",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L042-09",
          "rotation": 0,
          "anchor": [8, 3]
        }, {
          "uid": "L042-10",
          "rotation": 1,
          "anchor": [7, 3]
        }, {
          "uid": "L042-11",
          "rotation": 3,
          "anchor": [1, 2]
        }, {
          "uid": "L042-12",
          "rotation": 1,
          "anchor": [8, 5]
        }, {
          "uid": "L042-13",
          "rotation": 0,
          "anchor": [4, 6]
        }, {
          "uid": "L042-14",
          "rotation": 0,
          "anchor": [6, 0]
        }, {
          "uid": "L042-15",
          "rotation": 0,
          "anchor": [6, 9]
        }, {
          "uid": "L042-16",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L042-17",
          "rotation": 1,
          "anchor": [9, 0]
        }, {
          "uid": "L042-18",
          "rotation": 0,
          "anchor": [9, 8]
        }, {
          "uid": "L042-19",
          "rotation": 0,
          "anchor": [3, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 80,
          "nodes": 50001,
          "solutionCount": 24,
          "shapeComplexity": 3,
          "holeRatio": 0.19999999999999996
        }
      }, {
        "id": "L043",
        "chapter": 5,
        "rows": 10,
        "cols": 11,
        "mask": ["#.........#", "..........#", "#.........#", "#.##.#.#..#", "...#.#.#...", "#.#.......#", "#.#....#..#", "........#.#", "...........", "...#......#"],
        "animals": [{
          "uid": "L043-01",
          "animalId": "A20"
        }, {
          "uid": "L043-02",
          "animalId": "A19"
        }, {
          "uid": "L043-03",
          "animalId": "A14"
        }, {
          "uid": "L043-04",
          "animalId": "A14"
        }, {
          "uid": "L043-05",
          "animalId": "A14"
        }, {
          "uid": "L043-06",
          "animalId": "A14"
        }, {
          "uid": "L043-07",
          "animalId": "A17"
        }, {
          "uid": "L043-08",
          "animalId": "A17"
        }, {
          "uid": "L043-09",
          "animalId": "A17"
        }, {
          "uid": "L043-10",
          "animalId": "A18"
        }, {
          "uid": "L043-11",
          "animalId": "A18"
        }, {
          "uid": "L043-12",
          "animalId": "A08"
        }, {
          "uid": "L043-13",
          "animalId": "A10"
        }, {
          "uid": "L043-14",
          "animalId": "A11"
        }, {
          "uid": "L043-15",
          "animalId": "A11"
        }, {
          "uid": "L043-16",
          "animalId": "A07"
        }, {
          "uid": "L043-17",
          "animalId": "A04"
        }, {
          "uid": "L043-18",
          "animalId": "A04"
        }, {
          "uid": "L043-19",
          "animalId": "A01"
        }, {
          "uid": "L043-20",
          "animalId": "A01"
        }, {
          "uid": "L043-21",
          "animalId": "A01"
        }],
        "timeLimit": 142,
        "parTime": 79,
        "difficulty": 6.171,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3864404932,
        "solutions": [[{
          "uid": "L043-01",
          "rotation": 1,
          "anchor": [4, 0]
        }, {
          "uid": "L043-02",
          "rotation": 1,
          "anchor": [7, 0]
        }, {
          "uid": "L043-03",
          "rotation": 0,
          "anchor": [8, 7]
        }, {
          "uid": "L043-04",
          "rotation": 0,
          "anchor": [0, 6]
        }, {
          "uid": "L043-05",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L043-06",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L043-07",
          "rotation": 1,
          "anchor": [6, 3]
        }, {
          "uid": "L043-08",
          "rotation": 1,
          "anchor": [8, 2]
        }, {
          "uid": "L043-09",
          "rotation": 1,
          "anchor": [9, 2]
        }, {
          "uid": "L043-10",
          "rotation": 0,
          "anchor": [3, 5]
        }, {
          "uid": "L043-11",
          "rotation": 2,
          "anchor": [2, 2]
        }, {
          "uid": "L043-12",
          "rotation": 0,
          "anchor": [4, 5]
        }, {
          "uid": "L043-13",
          "rotation": 0,
          "anchor": [2, 8]
        }, {
          "uid": "L043-14",
          "rotation": 3,
          "anchor": [4, 8]
        }, {
          "uid": "L043-15",
          "rotation": 0,
          "anchor": [7, 7]
        }, {
          "uid": "L043-16",
          "rotation": 2,
          "anchor": [2, 0]
        }, {
          "uid": "L043-17",
          "rotation": 0,
          "anchor": [1, 9]
        }, {
          "uid": "L043-18",
          "rotation": 1,
          "anchor": [0, 8]
        }, {
          "uid": "L043-19",
          "rotation": 0,
          "anchor": [7, 2]
        }, {
          "uid": "L043-20",
          "rotation": 0,
          "anchor": [7, 5]
        }, {
          "uid": "L043-21",
          "rotation": 0,
          "anchor": [10, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 85,
          "nodes": 50001,
          "solutionCount": 24,
          "shapeComplexity": 2.9047619047619047,
          "holeRatio": 0.2272727272727273
        }
      }, {
        "id": "L044",
        "chapter": 5,
        "rows": 10,
        "cols": 11,
        "mask": ["...##...###", ".##........", ".....##..#.", "...........", ".....#..#..", ".##......#.", ".#.........", ".#.....#.#.", "........#..", ".....#.##.."],
        "animals": [{
          "uid": "L044-01",
          "animalId": "A20"
        }, {
          "uid": "L044-02",
          "animalId": "A14"
        }, {
          "uid": "L044-03",
          "animalId": "A14"
        }, {
          "uid": "L044-04",
          "animalId": "A14"
        }, {
          "uid": "L044-05",
          "animalId": "A16"
        }, {
          "uid": "L044-06",
          "animalId": "A17"
        }, {
          "uid": "L044-07",
          "animalId": "A18"
        }, {
          "uid": "L044-08",
          "animalId": "A18"
        }, {
          "uid": "L044-09",
          "animalId": "A08"
        }, {
          "uid": "L044-10",
          "animalId": "A08"
        }, {
          "uid": "L044-11",
          "animalId": "A08"
        }, {
          "uid": "L044-12",
          "animalId": "A08"
        }, {
          "uid": "L044-13",
          "animalId": "A09"
        }, {
          "uid": "L044-14",
          "animalId": "A10"
        }, {
          "uid": "L044-15",
          "animalId": "A10"
        }, {
          "uid": "L044-16",
          "animalId": "A10"
        }, {
          "uid": "L044-17",
          "animalId": "A11"
        }, {
          "uid": "L044-18",
          "animalId": "A12"
        }, {
          "uid": "L044-19",
          "animalId": "A04"
        }, {
          "uid": "L044-20",
          "animalId": "A01"
        }, {
          "uid": "L044-21",
          "animalId": "A01"
        }],
        "timeLimit": 144,
        "parTime": 80,
        "difficulty": 6.238,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 865487054,
        "solutions": [[{
          "uid": "L044-01",
          "rotation": 2,
          "anchor": [0, 2]
        }, {
          "uid": "L044-02",
          "rotation": 0,
          "anchor": [4, 5]
        }, {
          "uid": "L044-03",
          "rotation": 0,
          "anchor": [5, 7]
        }, {
          "uid": "L044-04",
          "rotation": 0,
          "anchor": [7, 5]
        }, {
          "uid": "L044-05",
          "rotation": 0,
          "anchor": [2, 6]
        }, {
          "uid": "L044-06",
          "rotation": 1,
          "anchor": [3, 1]
        }, {
          "uid": "L044-07",
          "rotation": 0,
          "anchor": [4, 1]
        }, {
          "uid": "L044-08",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L044-09",
          "rotation": 0,
          "anchor": [5, 0]
        }, {
          "uid": "L044-10",
          "rotation": 0,
          "anchor": [6, 4]
        }, {
          "uid": "L044-11",
          "rotation": 0,
          "anchor": [9, 8]
        }, {
          "uid": "L044-12",
          "rotation": 0,
          "anchor": [3, 8]
        }, {
          "uid": "L044-13",
          "rotation": 1,
          "anchor": [8, 2]
        }, {
          "uid": "L044-14",
          "rotation": 1,
          "anchor": [7, 0]
        }, {
          "uid": "L044-15",
          "rotation": 1,
          "anchor": [10, 4]
        }, {
          "uid": "L044-16",
          "rotation": 1,
          "anchor": [0, 5]
        }, {
          "uid": "L044-17",
          "rotation": 2,
          "anchor": [9, 1]
        }, {
          "uid": "L044-18",
          "rotation": 2,
          "anchor": [0, 8]
        }, {
          "uid": "L044-19",
          "rotation": 1,
          "anchor": [4, 4]
        }, {
          "uid": "L044-20",
          "rotation": 0,
          "anchor": [4, 7]
        }, {
          "uid": "L044-21",
          "rotation": 0,
          "anchor": [8, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 87,
          "nodes": 50001,
          "solutionCount": 12,
          "shapeComplexity": 2.761904761904762,
          "holeRatio": 0.2090909090909091
        }
      }, {
        "id": "L045",
        "chapter": 5,
        "rows": 12,
        "cols": 10,
        "mask": ["...#......", ".#.....#..", "#...#..##.", "#..#......", ".....##...", ".....##...", "..........", "........#.", "#.........", "......#...", "....#...##", "..###..###"],
        "animals": [{
          "uid": "L045-01",
          "animalId": "A20"
        }, {
          "uid": "L045-02",
          "animalId": "A19"
        }, {
          "uid": "L045-03",
          "animalId": "A14"
        }, {
          "uid": "L045-04",
          "animalId": "A15"
        }, {
          "uid": "L045-05",
          "animalId": "A15"
        }, {
          "uid": "L045-06",
          "animalId": "A16"
        }, {
          "uid": "L045-07",
          "animalId": "A16"
        }, {
          "uid": "L045-08",
          "animalId": "A17"
        }, {
          "uid": "L045-09",
          "animalId": "A17"
        }, {
          "uid": "L045-10",
          "animalId": "A18"
        }, {
          "uid": "L045-11",
          "animalId": "A18"
        }, {
          "uid": "L045-12",
          "animalId": "A08"
        }, {
          "uid": "L045-13",
          "animalId": "A08"
        }, {
          "uid": "L045-14",
          "animalId": "A09"
        }, {
          "uid": "L045-15",
          "animalId": "A09"
        }, {
          "uid": "L045-16",
          "animalId": "A11"
        }, {
          "uid": "L045-17",
          "animalId": "A11"
        }, {
          "uid": "L045-18",
          "animalId": "A12"
        }, {
          "uid": "L045-19",
          "animalId": "A06"
        }, {
          "uid": "L045-20",
          "animalId": "A04"
        }, {
          "uid": "L045-21",
          "animalId": "A01"
        }, {
          "uid": "L045-22",
          "animalId": "A01"
        }, {
          "uid": "L045-23",
          "animalId": "A01"
        }],
        "timeLimit": 158,
        "parTime": 88,
        "difficulty": 6.324,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 4042350215,
        "solutions": [[{
          "uid": "L045-01",
          "rotation": 0,
          "anchor": [0, 9]
        }, {
          "uid": "L045-02",
          "rotation": 0,
          "anchor": [2, 6]
        }, {
          "uid": "L045-03",
          "rotation": 0,
          "anchor": [7, 3]
        }, {
          "uid": "L045-04",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L045-05",
          "rotation": 2,
          "anchor": [3, 9]
        }, {
          "uid": "L045-06",
          "rotation": 3,
          "anchor": [5, 2]
        }, {
          "uid": "L045-07",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L045-08",
          "rotation": 1,
          "anchor": [1, 2]
        }, {
          "uid": "L045-09",
          "rotation": 1,
          "anchor": [4, 3]
        }, {
          "uid": "L045-10",
          "rotation": 2,
          "anchor": [5, 7]
        }, {
          "uid": "L045-11",
          "rotation": 2,
          "anchor": [7, 0]
        }, {
          "uid": "L045-12",
          "rotation": 0,
          "anchor": [8, 8]
        }, {
          "uid": "L045-13",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L045-14",
          "rotation": 1,
          "anchor": [0, 6]
        }, {
          "uid": "L045-15",
          "rotation": 0,
          "anchor": [5, 10]
        }, {
          "uid": "L045-16",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L045-17",
          "rotation": 3,
          "anchor": [5, 5]
        }, {
          "uid": "L045-18",
          "rotation": 1,
          "anchor": [8, 5]
        }, {
          "uid": "L045-19",
          "rotation": 0,
          "anchor": [4, 8]
        }, {
          "uid": "L045-20",
          "rotation": 1,
          "anchor": [0, 4]
        }, {
          "uid": "L045-21",
          "rotation": 0,
          "anchor": [9, 3]
        }, {
          "uid": "L045-22",
          "rotation": 0,
          "anchor": [5, 0]
        }, {
          "uid": "L045-23",
          "rotation": 0,
          "anchor": [8, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 95,
          "nodes": 37238,
          "solutionCount": 32,
          "shapeComplexity": 3,
          "holeRatio": 0.20833333333333337
        }
      }, {
        "id": "L046",
        "chapter": 5,
        "rows": 12,
        "cols": 10,
        "mask": ["####.....#", "#.........", "..........", "..........", "..........", "#..#.#.#..", "#........#", "..........", "..........", ".#........", "..........", "#.##..###."],
        "animals": [{
          "uid": "L046-01",
          "animalId": "A20"
        }, {
          "uid": "L046-02",
          "animalId": "A20"
        }, {
          "uid": "L046-03",
          "animalId": "A19"
        }, {
          "uid": "L046-04",
          "animalId": "A14"
        }, {
          "uid": "L046-05",
          "animalId": "A14"
        }, {
          "uid": "L046-06",
          "animalId": "A15"
        }, {
          "uid": "L046-07",
          "animalId": "A15"
        }, {
          "uid": "L046-08",
          "animalId": "A17"
        }, {
          "uid": "L046-09",
          "animalId": "A17"
        }, {
          "uid": "L046-10",
          "animalId": "A08"
        }, {
          "uid": "L046-11",
          "animalId": "A08"
        }, {
          "uid": "L046-12",
          "animalId": "A08"
        }, {
          "uid": "L046-13",
          "animalId": "A08"
        }, {
          "uid": "L046-14",
          "animalId": "A09"
        }, {
          "uid": "L046-15",
          "animalId": "A11"
        }, {
          "uid": "L046-16",
          "animalId": "A12"
        }, {
          "uid": "L046-17",
          "animalId": "A12"
        }, {
          "uid": "L046-18",
          "animalId": "A06"
        }, {
          "uid": "L046-19",
          "animalId": "A06"
        }, {
          "uid": "L046-20",
          "animalId": "A07"
        }, {
          "uid": "L046-21",
          "animalId": "A07"
        }, {
          "uid": "L046-22",
          "animalId": "A04"
        }, {
          "uid": "L046-23",
          "animalId": "A04"
        }, {
          "uid": "L046-24",
          "animalId": "A01"
        }],
        "timeLimit": 167,
        "parTime": 93,
        "difficulty": 6.499,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3972060424,
        "solutions": [[{
          "uid": "L046-01",
          "rotation": 0,
          "anchor": [4, 7]
        }, {
          "uid": "L046-02",
          "rotation": 2,
          "anchor": [6, 8]
        }, {
          "uid": "L046-03",
          "rotation": 0,
          "anchor": [2, 8]
        }, {
          "uid": "L046-04",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L046-05",
          "rotation": 0,
          "anchor": [6, 0]
        }, {
          "uid": "L046-06",
          "rotation": 1,
          "anchor": [1, 1]
        }, {
          "uid": "L046-07",
          "rotation": 2,
          "anchor": [2, 4]
        }, {
          "uid": "L046-08",
          "rotation": 1,
          "anchor": [9, 7]
        }, {
          "uid": "L046-09",
          "rotation": 1,
          "anchor": [1, 4]
        }, {
          "uid": "L046-10",
          "rotation": 0,
          "anchor": [7, 3]
        }, {
          "uid": "L046-11",
          "rotation": 0,
          "anchor": [4, 10]
        }, {
          "uid": "L046-12",
          "rotation": 0,
          "anchor": [7, 6]
        }, {
          "uid": "L046-13",
          "rotation": 0,
          "anchor": [2, 6]
        }, {
          "uid": "L046-14",
          "rotation": 1,
          "anchor": [0, 9]
        }, {
          "uid": "L046-15",
          "rotation": 3,
          "anchor": [4, 5]
        }, {
          "uid": "L046-16",
          "rotation": 1,
          "anchor": [4, 2]
        }, {
          "uid": "L046-17",
          "rotation": 1,
          "anchor": [8, 1]
        }, {
          "uid": "L046-18",
          "rotation": 1,
          "anchor": [6, 2]
        }, {
          "uid": "L046-19",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L046-20",
          "rotation": 3,
          "anchor": [8, 4]
        }, {
          "uid": "L046-21",
          "rotation": 2,
          "anchor": [2, 2]
        }, {
          "uid": "L046-22",
          "rotation": 0,
          "anchor": [5, 0]
        }, {
          "uid": "L046-23",
          "rotation": 1,
          "anchor": [0, 7]
        }, {
          "uid": "L046-24",
          "rotation": 0,
          "anchor": [8, 0]
        }]],
        "difficultyFeatures": {
          "terrainCells": 101,
          "nodes": 50001,
          "solutionCount": 16,
          "shapeComplexity": 2.875,
          "holeRatio": 0.15833333333333333
        }
      }, {
        "id": "L047",
        "chapter": 5,
        "rows": 11,
        "cols": 12,
        "mask": ["#...#..#...#", "#...#......#", "...........#", ".#...####...", "........#.#.", "....#.......", "....###...#.", "......#..#..", "#...........", "#...#....#..", "#....#......"],
        "animals": [{
          "uid": "L047-01",
          "animalId": "A20"
        }, {
          "uid": "L047-02",
          "animalId": "A20"
        }, {
          "uid": "L047-03",
          "animalId": "A19"
        }, {
          "uid": "L047-04",
          "animalId": "A19"
        }, {
          "uid": "L047-05",
          "animalId": "A19"
        }, {
          "uid": "L047-06",
          "animalId": "A14"
        }, {
          "uid": "L047-07",
          "animalId": "A14"
        }, {
          "uid": "L047-08",
          "animalId": "A14"
        }, {
          "uid": "L047-09",
          "animalId": "A15"
        }, {
          "uid": "L047-10",
          "animalId": "A16"
        }, {
          "uid": "L047-11",
          "animalId": "A16"
        }, {
          "uid": "L047-12",
          "animalId": "A18"
        }, {
          "uid": "L047-13",
          "animalId": "A18"
        }, {
          "uid": "L047-14",
          "animalId": "A18"
        }, {
          "uid": "L047-15",
          "animalId": "A08"
        }, {
          "uid": "L047-16",
          "animalId": "A10"
        }, {
          "uid": "L047-17",
          "animalId": "A11"
        }, {
          "uid": "L047-18",
          "animalId": "A06"
        }, {
          "uid": "L047-19",
          "animalId": "A06"
        }, {
          "uid": "L047-20",
          "animalId": "A04"
        }, {
          "uid": "L047-21",
          "animalId": "A04"
        }, {
          "uid": "L047-22",
          "animalId": "A01"
        }, {
          "uid": "L047-23",
          "animalId": "A01"
        }, {
          "uid": "L047-24",
          "animalId": "A01"
        }],
        "timeLimit": 173,
        "parTime": 96,
        "difficulty": 6.655,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 2900625753,
        "solutions": [[{
          "uid": "L047-01",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L047-02",
          "rotation": 3,
          "anchor": [5, 0]
        }, {
          "uid": "L047-03",
          "rotation": 1,
          "anchor": [1, 5]
        }, {
          "uid": "L047-04",
          "rotation": 1,
          "anchor": [5, 4]
        }, {
          "uid": "L047-05",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L047-06",
          "rotation": 0,
          "anchor": [8, 4]
        }, {
          "uid": "L047-07",
          "rotation": 0,
          "anchor": [4, 7]
        }, {
          "uid": "L047-08",
          "rotation": 0,
          "anchor": [9, 7]
        }, {
          "uid": "L047-09",
          "rotation": 0,
          "anchor": [8, 1]
        }, {
          "uid": "L047-10",
          "rotation": 2,
          "anchor": [1, 7]
        }, {
          "uid": "L047-11",
          "rotation": 0,
          "anchor": [7, 6]
        }, {
          "uid": "L047-12",
          "rotation": 3,
          "anchor": [1, 8]
        }, {
          "uid": "L047-13",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L047-14",
          "rotation": 0,
          "anchor": [8, 8]
        }, {
          "uid": "L047-15",
          "rotation": 0,
          "anchor": [6, 9]
        }, {
          "uid": "L047-16",
          "rotation": 1,
          "anchor": [11, 4]
        }, {
          "uid": "L047-17",
          "rotation": 0,
          "anchor": [0, 5]
        }, {
          "uid": "L047-18",
          "rotation": 0,
          "anchor": [9, 3]
        }, {
          "uid": "L047-19",
          "rotation": 0,
          "anchor": [8, 0]
        }, {
          "uid": "L047-20",
          "rotation": 1,
          "anchor": [11, 9]
        }, {
          "uid": "L047-21",
          "rotation": 0,
          "anchor": [3, 7]
        }, {
          "uid": "L047-22",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L047-23",
          "rotation": 0,
          "anchor": [4, 10]
        }, {
          "uid": "L047-24",
          "rotation": 0,
          "anchor": [9, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 104,
          "nodes": 50001,
          "solutionCount": 24,
          "shapeComplexity": 3.1666666666666665,
          "holeRatio": 0.21212121212121215
        }
      }, {
        "id": "L048",
        "chapter": 5,
        "rows": 11,
        "cols": 12,
        "mask": ["............", "............", "....#.##....", "............", "......##....", "##....##.##.", "..........#.", "......#.....", ".........#.#", "..#.........", "....#.####.#"],
        "animals": [{
          "uid": "L048-01",
          "animalId": "A20"
        }, {
          "uid": "L048-02",
          "animalId": "A20"
        }, {
          "uid": "L048-03",
          "animalId": "A19"
        }, {
          "uid": "L048-04",
          "animalId": "A19"
        }, {
          "uid": "L048-05",
          "animalId": "A14"
        }, {
          "uid": "L048-06",
          "animalId": "A15"
        }, {
          "uid": "L048-07",
          "animalId": "A15"
        }, {
          "uid": "L048-08",
          "animalId": "A15"
        }, {
          "uid": "L048-09",
          "animalId": "A16"
        }, {
          "uid": "L048-10",
          "animalId": "A17"
        }, {
          "uid": "L048-11",
          "animalId": "A17"
        }, {
          "uid": "L048-12",
          "animalId": "A18"
        }, {
          "uid": "L048-13",
          "animalId": "A18"
        }, {
          "uid": "L048-14",
          "animalId": "A18"
        }, {
          "uid": "L048-15",
          "animalId": "A18"
        }, {
          "uid": "L048-16",
          "animalId": "A08"
        }, {
          "uid": "L048-17",
          "animalId": "A09"
        }, {
          "uid": "L048-18",
          "animalId": "A09"
        }, {
          "uid": "L048-19",
          "animalId": "A10"
        }, {
          "uid": "L048-20",
          "animalId": "A10"
        }, {
          "uid": "L048-21",
          "animalId": "A12"
        }, {
          "uid": "L048-22",
          "animalId": "A01"
        }, {
          "uid": "L048-23",
          "animalId": "A01"
        }, {
          "uid": "L048-24",
          "animalId": "A01"
        }],
        "timeLimit": 182,
        "parTime": 101,
        "difficulty": 6.817,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3019758984,
        "solutions": [[{
          "uid": "L048-01",
          "rotation": 3,
          "anchor": [1, 0]
        }, {
          "uid": "L048-02",
          "rotation": 2,
          "anchor": [2, 3]
        }, {
          "uid": "L048-03",
          "rotation": 1,
          "anchor": [3, 6]
        }, {
          "uid": "L048-04",
          "rotation": 0,
          "anchor": [1, 6]
        }, {
          "uid": "L048-05",
          "rotation": 0,
          "anchor": [9, 8]
        }, {
          "uid": "L048-06",
          "rotation": 0,
          "anchor": [1, 9]
        }, {
          "uid": "L048-07",
          "rotation": 3,
          "anchor": [6, 6]
        }, {
          "uid": "L048-08",
          "rotation": 1,
          "anchor": [8, 4]
        }, {
          "uid": "L048-09",
          "rotation": 1,
          "anchor": [3, 8]
        }, {
          "uid": "L048-10",
          "rotation": 1,
          "anchor": [0, 6]
        }, {
          "uid": "L048-11",
          "rotation": 1,
          "anchor": [5, 1]
        }, {
          "uid": "L048-12",
          "rotation": 3,
          "anchor": [6, 1]
        }, {
          "uid": "L048-13",
          "rotation": 3,
          "anchor": [6, 7]
        }, {
          "uid": "L048-14",
          "rotation": 0,
          "anchor": [9, 0]
        }, {
          "uid": "L048-15",
          "rotation": 3,
          "anchor": [9, 5]
        }, {
          "uid": "L048-16",
          "rotation": 0,
          "anchor": [10, 0]
        }, {
          "uid": "L048-17",
          "rotation": 0,
          "anchor": [6, 0]
        }, {
          "uid": "L048-18",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L048-19",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L048-20",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L048-21",
          "rotation": 0,
          "anchor": [9, 3]
        }, {
          "uid": "L048-22",
          "rotation": 0,
          "anchor": [11, 4]
        }, {
          "uid": "L048-23",
          "rotation": 0,
          "anchor": [5, 10]
        }, {
          "uid": "L048-24",
          "rotation": 0,
          "anchor": [4, 1]
        }]],
        "difficultyFeatures": {
          "terrainCells": 110,
          "nodes": 50001,
          "solutionCount": 24,
          "shapeComplexity": 3.4166666666666665,
          "holeRatio": 0.16666666666666663
        }
      }, {
        "id": "L049",
        "chapter": 5,
        "rows": 11,
        "cols": 12,
        "mask": [".......#####", ".....#......", ".........#.#", "...........#", "............", ".#..........", "....#...#...", "............", "...#.......#", "#...........", "#....##.##.#"],
        "animals": [{
          "uid": "L049-01",
          "animalId": "A20"
        }, {
          "uid": "L049-02",
          "animalId": "A20"
        }, {
          "uid": "L049-03",
          "animalId": "A19"
        }, {
          "uid": "L049-04",
          "animalId": "A19"
        }, {
          "uid": "L049-05",
          "animalId": "A14"
        }, {
          "uid": "L049-06",
          "animalId": "A14"
        }, {
          "uid": "L049-07",
          "animalId": "A14"
        }, {
          "uid": "L049-08",
          "animalId": "A15"
        }, {
          "uid": "L049-09",
          "animalId": "A16"
        }, {
          "uid": "L049-10",
          "animalId": "A16"
        }, {
          "uid": "L049-11",
          "animalId": "A17"
        }, {
          "uid": "L049-12",
          "animalId": "A17"
        }, {
          "uid": "L049-13",
          "animalId": "A17"
        }, {
          "uid": "L049-14",
          "animalId": "A17"
        }, {
          "uid": "L049-15",
          "animalId": "A18"
        }, {
          "uid": "L049-16",
          "animalId": "A08"
        }, {
          "uid": "L049-17",
          "animalId": "A09"
        }, {
          "uid": "L049-18",
          "animalId": "A10"
        }, {
          "uid": "L049-19",
          "animalId": "A11"
        }, {
          "uid": "L049-20",
          "animalId": "A12"
        }, {
          "uid": "L049-21",
          "animalId": "A07"
        }, {
          "uid": "L049-22",
          "animalId": "A07"
        }, {
          "uid": "L049-23",
          "animalId": "A01"
        }, {
          "uid": "L049-24",
          "animalId": "A01"
        }],
        "timeLimit": 184,
        "parTime": 102,
        "difficulty": 7.22,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 1175167191,
        "solutions": [[{
          "uid": "L049-01",
          "rotation": 3,
          "anchor": [2, 3]
        }, {
          "uid": "L049-02",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L049-03",
          "rotation": 1,
          "anchor": [1, 6]
        }, {
          "uid": "L049-04",
          "rotation": 0,
          "anchor": [4, 7]
        }, {
          "uid": "L049-05",
          "rotation": 0,
          "anchor": [6, 8]
        }, {
          "uid": "L049-06",
          "rotation": 0,
          "anchor": [9, 8]
        }, {
          "uid": "L049-07",
          "rotation": 0,
          "anchor": [8, 6]
        }, {
          "uid": "L049-08",
          "rotation": 2,
          "anchor": [4, 0]
        }, {
          "uid": "L049-09",
          "rotation": 0,
          "anchor": [1, 8]
        }, {
          "uid": "L049-10",
          "rotation": 0,
          "anchor": [6, 3]
        }, {
          "uid": "L049-11",
          "rotation": 0,
          "anchor": [4, 2]
        }, {
          "uid": "L049-12",
          "rotation": 1,
          "anchor": [0, 4]
        }, {
          "uid": "L049-13",
          "rotation": 0,
          "anchor": [7, 1]
        }, {
          "uid": "L049-14",
          "rotation": 1,
          "anchor": [10, 2]
        }, {
          "uid": "L049-15",
          "rotation": 1,
          "anchor": [7, 5]
        }, {
          "uid": "L049-16",
          "rotation": 0,
          "anchor": [8, 3]
        }, {
          "uid": "L049-17",
          "rotation": 1,
          "anchor": [5, 5]
        }, {
          "uid": "L049-18",
          "rotation": 1,
          "anchor": [11, 4]
        }, {
          "uid": "L049-19",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L049-20",
          "rotation": 2,
          "anchor": [2, 9]
        }, {
          "uid": "L049-21",
          "rotation": 2,
          "anchor": [0, 3]
        }, {
          "uid": "L049-22",
          "rotation": 2,
          "anchor": [4, 3]
        }, {
          "uid": "L049-23",
          "rotation": 0,
          "anchor": [8, 8]
        }, {
          "uid": "L049-24",
          "rotation": 0,
          "anchor": [6, 8]
        }]],
        "difficultyFeatures": {
          "terrainCells": 111,
          "nodes": 50001,
          "solutionCount": 4,
          "shapeComplexity": 3.4166666666666665,
          "holeRatio": 0.15909090909090906
        }
      }, {
        "id": "L050",
        "chapter": 5,
        "rows": 12,
        "cols": 12,
        "mask": ["#..#....#.#.", ".......#....", "...#.#......", "............", ".#.#........", ".#..#.#...#.", "..........#.", "...#...#..#.", "......##..#.", "....#.......", "#...........", "#......###.."],
        "animals": [{
          "uid": "L050-01",
          "animalId": "A20"
        }, {
          "uid": "L050-02",
          "animalId": "A20"
        }, {
          "uid": "L050-03",
          "animalId": "A20"
        }, {
          "uid": "L050-04",
          "animalId": "A20"
        }, {
          "uid": "L050-05",
          "animalId": "A19"
        }, {
          "uid": "L050-06",
          "animalId": "A14"
        }, {
          "uid": "L050-07",
          "animalId": "A14"
        }, {
          "uid": "L050-08",
          "animalId": "A14"
        }, {
          "uid": "L050-09",
          "animalId": "A15"
        }, {
          "uid": "L050-10",
          "animalId": "A15"
        }, {
          "uid": "L050-11",
          "animalId": "A17"
        }, {
          "uid": "L050-12",
          "animalId": "A17"
        }, {
          "uid": "L050-13",
          "animalId": "A17"
        }, {
          "uid": "L050-14",
          "animalId": "A17"
        }, {
          "uid": "L050-15",
          "animalId": "A18"
        }, {
          "uid": "L050-16",
          "animalId": "A08"
        }, {
          "uid": "L050-17",
          "animalId": "A09"
        }, {
          "uid": "L050-18",
          "animalId": "A09"
        }, {
          "uid": "L050-19",
          "animalId": "A10"
        }, {
          "uid": "L050-20",
          "animalId": "A11"
        }, {
          "uid": "L050-21",
          "animalId": "A12"
        }, {
          "uid": "L050-22",
          "animalId": "A06"
        }, {
          "uid": "L050-23",
          "animalId": "A04"
        }, {
          "uid": "L050-24",
          "animalId": "A01"
        }],
        "timeLimit": 194,
        "parTime": 108,
        "difficulty": 7.883,
        "difficultyReviewed": false,
        "generatorVersion": "gen-2.0.0",
        "seed": 3900174992,
        "solutions": [[{
          "uid": "L050-01",
          "rotation": 2,
          "anchor": [4, 9]
        }, {
          "uid": "L050-02",
          "rotation": 2,
          "anchor": [7, 8]
        }, {
          "uid": "L050-03",
          "rotation": 1,
          "anchor": [7, 5]
        }, {
          "uid": "L050-04",
          "rotation": 1,
          "anchor": [6, 2]
        }, {
          "uid": "L050-05",
          "rotation": 0,
          "anchor": [10, 9]
        }, {
          "uid": "L050-06",
          "rotation": 0,
          "anchor": [8, 0]
        }, {
          "uid": "L050-07",
          "rotation": 0,
          "anchor": [9, 2]
        }, {
          "uid": "L050-08",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L050-09",
          "rotation": 0,
          "anchor": [1, 10]
        }, {
          "uid": "L050-10",
          "rotation": 1,
          "anchor": [5, 4]
        }, {
          "uid": "L050-11",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L050-12",
          "rotation": 0,
          "anchor": [1, 8]
        }, {
          "uid": "L050-13",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L050-14",
          "rotation": 1,
          "anchor": [11, 4]
        }, {
          "uid": "L050-15",
          "rotation": 1,
          "anchor": [0, 7]
        }, {
          "uid": "L050-16",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L050-17",
          "rotation": 1,
          "anchor": [3, 5]
        }, {
          "uid": "L050-18",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L050-19",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L050-20",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L050-21",
          "rotation": 0,
          "anchor": [1, 9]
        }, {
          "uid": "L050-22",
          "rotation": 1,
          "anchor": [11, 0]
        }, {
          "uid": "L050-23",
          "rotation": 0,
          "anchor": [5, 7]
        }, {
          "uid": "L050-24",
          "rotation": 0,
          "anchor": [9, 4]
        }]],
        "difficultyFeatures": {
          "terrainCells": 118,
          "nodes": 50001,
          "solutionCount": 2,
          "shapeComplexity": 3.5,
          "holeRatio": 0.18055555555555558
        }
      }]);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/catMesh.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './shape.ts', './config.ts', './bundled.generated.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, shapeBBox, SHAPE_BY_ID, ANIMALS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      shapeBBox = module.shapeBBox;
    }, function (module) {
      SHAPE_BY_ID = module.SHAPE_BY_ID;
    }, function (module) {
      ANIMALS = module.ANIMALS;
    }],
    execute: function () {
      exports({
        catMesh: catMesh,
        installLoaf: installLoaf,
        renderCatMesh: renderCatMesh
      });
      cclegacy._RF.push({}, "b8a32fXX1BPla7uARSPZzaE", "catMesh", undefined);
      var catShapes = exports('catShapes', Object.fromEntries(ANIMALS.map(function (_ref) {
        var id = _ref.id,
          shapeId = _ref.shapeId;
        return [id, shapeId];
      })));

      // bake_a01.py writes camera-aligned XYZ, baked sRGB and uint16 triangles.
      // Keep the source immutable: callers flip Y and append their own shadow.
      var loaves = new Map();
      function installLoaf(buffer, id) {
        if (id === void 0) {
          id = 'A01';
        }
        var data = new DataView(buffer);
        var count = data.getUint32(4, true),
          faces = data.getUint32(8, true);
        var end = 12 + count * 16;
        if (data.getUint32(0) !== 0x41303176 || !count || count >= 65535 || !faces || end + faces * 6 !== data.byteLength) throw new Error('Invalid baked cat mesh');
        for (var i = end; i < data.byteLength; i += 2) if (data.getUint16(i, true) >= count) throw new Error('Invalid baked cat index');
        loaves.set(id, data);
      }

      // Creator 3.8 builtin-unlit squares vertex colors, applies ACES and takes
      // the square root. Invert that curve once per byte for the studio bake.
      // RGBA32F mesh attributes allow the highlights to exceed 1 before mapping.
      var studioInput = Array.from({
        length: 256
      }, function (_, _byte) {
        var y = Math.pow(_byte / 255, 2);
        var a = 2.51 - 2.43 * y,
          b = .03 - .59 * y;
        return Math.sqrt((Math.sqrt(b * b + 4 * a * .14 * y) - b) / (2 * a));
      });
      function renderCatMesh(id, rotation) {
        var loaf = loaves.get(id);
        if (loaf) return loafMesh(loaf, rotation & 3, studioInput);
        return catMesh(id, rotation);
      }
      function loafMesh(data, turns, input) {
        var positions = [],
          indices = [],
          colors = [];
        var end = 12 + data.getUint32(4, true) * 16;
        for (var i = 12; i < end; i += 16) {
          var x = data.getFloat32(i, true),
            y = data.getFloat32(i + 4, true);
          for (var k = 0; k < turns; k++) {
            var _ref2 = [1 - y, x];
            x = _ref2[0];
            y = _ref2[1];
          }
          positions.push(x, y, data.getFloat32(i + 8, true));
          for (var j = 12; j < 15; j++) {
            var _byte2 = data.getUint8(i + j);
            colors.push(input ? input[_byte2] : _byte2 / 255);
          }
          colors.push(1);
        }
        for (var _i = end; _i < data.byteLength; _i += 2) indices.push(data.getUint16(_i, true));
        return {
          positions: positions,
          indices: indices,
          colors: colors
        };
      }

      // Board coordinates in cells. Bake a broad upper-left light into the vertex
      // colors for the fixed orthographic camera, keeping one material per scene.
      function catMesh(id, rotation) {
        var _id;
        var loaf = loaves.get(id);
        if (loaf) return loafMesh(loaf, rotation & 3);
        var shape = SHAPE_BY_ID.get(catShapes[id]);
        if (!shape) throw new Error('Unknown cat pose ' + id);
        var positions = [],
          indices = [],
          colors = [];
        var turns = rotation & 3;
        var boxes = shape.rotations.map(shapeBBox);
        var face;
        function oval(x, y, z, w, h, d, color, angle, ear, pattern, curl, bend) {
          if (angle === void 0) {
            angle = 0;
          }
          if (ear === void 0) {
            ear = false;
          }
          if (curl === void 0) {
            curl = false;
          }
          if (bend === void 0) {
            bend = 0;
          }
          var first = positions.length / 3;
          var c = Math.cos(angle),
            s = Math.sin(angle);
          var n = pattern || curl ? 80 : w > .24 ? 24 : 12;
          for (var j = 0; j <= n / 2; j++) {
            var lat = Math.PI * (j / n * 2 - .5);
            for (var i = 0; i < n; i++) {
              var lon = i * Math.PI * 2 / n;
              var _u = Math.cos(lat) * Math.cos(lon),
                _v = Math.cos(lat) * Math.sin(lon);
              var t = Math.sin(lat);
              var dx = w * _u * (ear ? .78 + .55 * _v : 1);
              var px = x + c * dx - s * h * _v,
                py = y + s * dx + c * h * _v;
              var nx = c * _u - s * _v,
                ny = s * _u + c * _v;
              if (bend) {
                var offset = bend * Math.sin(Math.PI * _u) * (1 - _u * _u);
                px -= s * offset;
                py += c * offset;
              }
              if (curl) {
                var _a = 2.12 * _v - .58,
                  radius = .25 + w * _u;
                px = x + radius * Math.cos(_a);
                py = y + radius * Math.sin(_a);
                nx = _u * Math.cos(_a) - _v * Math.sin(_a);
                ny = _u * Math.sin(_a) + _v * Math.cos(_a);
              }
              if (face) {
                var cos = Math.cos(face.angle),
                  sin = Math.sin(face.angle);
                var _ref3 = [face.x + face.r * (cos * px - sin * py), face.y + face.r * (sin * px + cos * py)];
                px = _ref3[0];
                py = _ref3[1];
                var _ref4 = [cos * nx - sin * ny, sin * nx + cos * ny];
                nx = _ref4[0];
                ny = _ref4[1];
              }
              if (id === 'A06') {
                var _ref5 = [py, 1 - px];
                px = _ref5[0];
                py = _ref5[1];
                var _ref6 = [ny, -nx];
                nx = _ref6[0];
                ny = _ref6[1];
              }
              for (var k = 0; k < turns; k++) {
                var _ref7 = [boxes[k].height - py, px];
                px = _ref7[0];
                py = _ref7[1];
                var _ref8 = [-ny, nx];
                nx = _ref8[0];
                ny = _ref8[1];
              }
              positions.push(px, py, z + d * t);
              var light = Math.max(0, .79 * t - .36 * nx - .48 * ny);
              var shade = .65 + .32 * light + .11 * Math.pow(1 - Math.abs(t), 3);
              var pigment = pattern ? pattern(_u, _v) : color;
              for (var _i2 = 0, _arr = [16, 8, 0]; _i2 < _arr.length; _i2++) {
                var shift = _arr[_i2];
                colors.push(Math.min(1, (pigment >> shift & 255) / 255 * shade + .045 * Math.pow(light, 8)));
              }
              colors.push(1);
              var a = first + j * n + i,
                b = first + j * n + (i + 1) % n;
              // Reverse winding for the renderer's downward board Y.
              if (j > 0 && j < n / 2) indices.push(a, a + n, b);
              if (j < n / 2 - 1) indices.push(b, a + n, b + n);
            }
          }
        }
        var milk = 0xfff6e2,
          ink = 0x302533,
          pink = 0xff989a;
        // Feather each coat boundary over roughly one sample interval.
        function blend(a, b, distance) {
          var f = Math.max(0, Math.min(1, .5 + distance * 6));
          var rgb = 0;
          for (var _i3 = 0, _arr2 = [16, 8, 0]; _i3 < _arr2.length; _i3++) {
            var shift = _arr2[_i3];
            rgb |= Math.round((a >> shift & 255) * (1 - f) + (b >> shift & 255) * f) << shift;
          }
          return rgb;
        }
        if (id === 'A01' || id === 'A06' || id === 'A08') {
          var curled = id === 'A08',
            stretch = id === 'A06';
          var orange = 0xffab51,
            grey = 0x76645f,
            _fur = stretch ? 0x98afc9 : orange;
          // Model the stretch upright, then transform to S3's horizontal base pose.
          if (curled) {
            oval(1, 1, .41, .96, .95, .42, milk, 0, false, function (u, v) {
              var ginger = Math.max(.46 - Math.hypot(u + .25, v + .85), .53 - Math.hypot(u - .76, v - .28));
              var charcoal = Math.max(.51 - Math.hypot(u - .43, v + .62), .32 - Math.hypot(u + .12, v - .9));
              return blend(blend(milk, orange, ginger), grey, charcoal);
            });
            oval(1.26, 1.39, .71, .58, .24, .19, milk, -.69, false, function (u) {
              return blend(blend(milk, orange, u - .55), grey, -.46 - u);
            });
          } else if (stretch) {
            oval(.46, .45, .29, .164, .4, .15, _fur, 0, false, undefined, true);
            oval(.5, 1.42, .31, .415, 1.02, .36, _fur, 0, false, function (u) {
              return blend(_fur, milk, Math.abs(u) - .8);
            });
            for (var _i4 = 0, _arr3 = [-1, 1]; _i4 < _arr3.length; _i4++) {
              var side = _arr3[_i4];
              oval(.5 + side * .202, 2.48, .37, .184, .49, .15, _fur, 0, false, function (_, v) {
                return blend(_fur, milk, v - .24);
              });
            }
          } else {
            oval(.53, .47, .28, .44, .435, .29, orange);
            oval(.78, .65, .48, .14, .302, .14, orange, .51, false, function (_, v) {
              return blend(orange, milk, v - .26);
            });
            for (var _i5 = 0, _arr4 = [-1, 1]; _i5 < _arr4.length; _i5++) {
              var _side = _arr4[_i5];
              oval(.44 + _side * .1, .846, .42, .1, .095, .11, milk);
            }
          }
          var cx = curled ? .71 : stretch ? .5 : .438,
            cy = curled ? 1.132 : stretch ? 2.14 : .555;
          var _r = curled ? 1.24 : stretch ? 1.08 : .94,
            angle = curled ? -.59 : stretch ? .12 : -.12;
          face = {
            x: cx,
            y: cy,
            r: _r,
            angle: angle
          };
          for (var _i6 = 0, _arr5 = [-1, 1]; _i6 < _arr5.length; _i6++) {
            var _side2 = _arr5[_i6];
            oval(_side2 * .27, -.21, .76, .15, .236, .13, curled && _side2 > 0 ? grey : _fur, _side2 * .43, true);
            oval(_side2 * .276, -.23, .81, .094, .15, .103, pink, _side2 * .43, true);
          }
          oval(0, 0, .8, .416, .339, .3, _fur, 0, false, function (u, v) {
            return blend(curled ? blend(_fur, grey, u - .22) : _fur, milk, Math.max(v - .36 + .59 * Math.pow(1 - Math.abs(u), 3), .09 + .21 * v - Math.abs(u)));
          });
          for (var _i7 = 0, _arr6 = [-1, 1]; _i7 < _arr6.length; _i7++) {
            var _side3 = _arr6[_i7];
            var ex = _side3 * .166;
            if (!stretch && !curled) {
              oval(ex, .026, 1.077, .046, .063, .038, 0x43251c);
              oval(ex - .012, .009, 1.112, .013, .014, .009, 0xffffff);
            } else {
              for (var i = -4; i <= 4; i++) {
                var q = i / 4;
                oval(ex + q * .071, .03 + (stretch ? 1 : -1) * (.045 * q * q - .02), 1.094 - .34 * Math.pow(ex + q * .071, 2), .019, .017, .015, 0x4a281c);
              }
            }
            for (var _i8 = 0; _i8 < 8; _i8++) oval(_side3 * _i8 * .011, .111 + .033 * Math.sin(_i8 * .42), 1.083, .009, .01, .009, 0x632e20);
          }
          oval(0, .093, 1.097, .036, .026, .018, 0xff907e);
          return {
            positions: positions,
            indices: indices,
            colors: colors
          };
        }
        function kitten(x, y, r, angle, coat, stripe, sleepy) {
          if (sleepy === void 0) {
            sleepy = false;
          }
          face = {
            x: x,
            y: y,
            r: r,
            angle: angle
          };
          for (var _i9 = 0, _arr7 = [-1, 1]; _i9 < _arr7.length; _i9++) {
            var s = _arr7[_i9];
            oval(s * .289, -.275, .612, .178, .23, .135, stripe, s * .39, true);
            oval(s * .296, -.297, .724, .107, .147, .069, pink, s * .39, true);
          }
          oval(0, 0, .61, .459, .372, .29, coat, 0, false, function (u, v) {
            var blaze = blend(coat, milk, .22 + .54 * v - Math.abs(u));
            var bars = Math.min(Math.abs(u) * .83, Math.abs(Math.abs(u) - .265) + .04);
            return blend(blaze, stripe, Math.min(.094 - bars, -v - .36 - Math.abs(u) * .49) * 2);
          });
          for (var _i10 = 0, _arr8 = [-1, 1]; _i10 < _arr8.length; _i10++) {
            var _s = _arr8[_i10];
            if (sleepy) {
              for (var _i11 = 0, _arr9 = [-1, 1]; _i11 < _arr9.length; _i11++) {
                var t = _arr9[_i11];
                oval(_s * .178 + t * .039, .012, .883, .054, .019, .02, ink, t * .43);
              }
            } else {
              oval(_s * .182, .014, .874, .092, .104, .063, ink);
              oval(_s * .182 - .029, -.018, .933, .031, .031, .013, 0xffffff);
              oval(_s * .182 + .034, .049, .929, .015, .015, .011, 0xffdfb2);
            }
            oval(_s * .284, .113, .835, .065, .034, .02, pink);
            oval(_s * .071, .126, .887, .099, .083, .046, milk);
            oval(_s * .024, .147, .93, .032, .011, .012, ink, _s * .46);
            oval(_s * .074, .145, .93, .032, .011, .012, ink, -_s * .5);
            for (var _i12 = 0, _arr10 = [-1, 1]; _i12 < _arr10.length; _i12++) {
              var _t = _arr10[_i12];
              oval(_s * .371, .128 + _t * .041, .804, .101, .009, .01, 0x674738, _s * _t * .21);
            }
          }
          oval(0, .098, .937, .046, .032, .023, 0xe47779, 0, true);
          face = undefined;
        }
        function paw(x, y, r, angle) {
          face = {
            x: x,
            y: y,
            r: r,
            angle: angle
          };
          oval(0, 0, .578, .239, .251, .197, milk);
          oval(0, .047, .773, .104, .078, .024, pink);
          for (var _i13 = 0, _arr11 = [-1, 0, 1]; _i13 < _arr11.length; _i13++) {
            var _i14 = _arr11[_i13];
            oval(.103 * _i14, -.1 + .033 * _i14 * _i14, .753, .04, .05, .024, pink);
          }
          face = undefined;
        }
        // Local +X runs from the rump to the tip.
        function tail(x, y, length, r, angle, bend, coat, tip) {
          oval(x, y, .26, length / 2, r, .17, coat, angle, false, function (u) {
            return blend(coat, tip, u - .52);
          }, false, bend);
        }
        // Only expose pads on upturned feet. Resting paws show their toes.
        function toes(x, y, r, angle, z) {
          if (z === void 0) {
            z = .46;
          }
          face = {
            x: x,
            y: y,
            r: r,
            angle: angle
          };
          oval(0, 0, z, .189, .178, .153, milk);
          for (var _i15 = 0, _arr12 = [-1, 1]; _i15 < _arr12.length; _i15++) {
            var s = _arr12[_i15];
            oval(.097 * s, .043, z + .009, .091, .122, .105, milk);
          }
          face = undefined;
        }
        if (id === 'A14') {
          // X5 — belly down, forelegs reaching out from the shoulders.
          var ginger = 0xffb65b,
            rust = 0xc26c32;
          oval(1.5, 1.285, .35, .455, .809, .347, ginger, 0, false, function (u, v) {
            return blend(ginger, rust, Math.min(Math.abs(u) - .47, Math.cos(v * 13) - .56));
          });
          for (var _i16 = 0, _arr13 = [-1, 1]; _i16 < _arr13.length; _i16++) {
            var s = _arr13[_i16];
            oval(1.5 + s * .224, .831, .302, .243, .383, .252, ginger, s * .2);
            toes(1.5 + s * .229, .385, .94, Math.PI, .386);
            oval(1.5 + s * .641, 1.543, .311, .584, .227, .221, ginger, s * .319);
            toes(1.5 + s * 1.131, 1.742, 1.22, -s * 1.06, .411);
          }
          tail(1.5, .592, .998, .124, -1.48, .1, rust, milk);
          kitten(1.5, 2.035, 1, .119, ginger, rust);
        } else if (id === 'A15') {
          // U5 — resting cheek on folded front paws, tail raised behind the hip.
          var _grey = 0xa3aec6,
            charcoal = 0x535b78;
          tail(2.506, .918, 1.653, .228, -1.46, .137, _grey, milk);
          oval(1.412, 1.505, .32, 1.207, .454, .306, _grey, 0, false, function (u, v) {
            return blend(_grey, charcoal, Math.min(-v - .24, Math.cos(14 * u) - .42));
          });
          oval(2.161, 1.477, .354, .504, .445, .315, _grey);
          oval(1.927, 1.733, .481, .409, .175, .139, _grey, -.13);
          toes(1.594, 1.754, .871, 1.57, .582);
          oval(.534, 1.202, .332, .42, .615, .301, _grey);
          for (var _i17 = 0, _arr14 = [-1, 1]; _i17 < _arr14.length; _i17++) {
            var _s2 = _arr14[_i17];
            toes(.5 + _s2 * .202, 1.016, .986, _s2 * .15, .564);
          }
          kitten(.5, .603, .968, .122, _grey, charcoal, true);
        } else if (id === 'A16') {
          // P5 — calico reaching one paw down from a crouch.
          var caramel = 0xf2a24e,
            cocoa = 0x624448;
          oval(1.059, 1.016, .339, .896, .864, .324, milk, 0, false, function (u, v) {
            return blend(blend(milk, caramel, u + .38 * v - .38), cocoa, .39 - Math.hypot(u - .52, v + .33));
          });
          oval(1.532, 1.286, .42, .395, .484, .259, caramel, .27);
          oval(1.41, 1.536, .57, .145, .161, .126, cocoa, 0, false, undefined, true);
          oval(.493, 1.773, .375, .246, .798, .208, caramel, .086);
          toes(.432, 2.512, 1.39, .085);
          oval(.987, 1.416, .477, .206, .316, .196, caramel, -.22);
          toes(1.069, 1.666, 1.12, -.21, .56);
          kitten(.74, .84, 1.394, -.151, caramel, cocoa);
        } else if (id === 'A17') {
          // I5 — full stretch, forelegs forward and hind feet trailing.
          var cream = 0xffdb9d,
            tan = 0xc28752;
          tail(3.852, .468, 2.105, .174, .027, .138, tan, milk);
          oval(2.036, .476, .331, 1.055, .398, .31, cream, 0, false, function (u, v) {
            return blend(cream, tan, Math.min(-v - .18, Math.cos(13 * u) - .51));
          });
          for (var _i18 = 0, _arr15 = [-1, 1]; _i18 < _arr15.length; _i18++) {
            var _s3 = _arr15[_i18];
            oval(.849, .509 + _s3 * .251, .293, .65, .15, .139, cream, _s3 * .075);
            toes(.266, .509 + _s3 * .22, .896, 1.57, .319);
            oval(2.836, .502 + _s3 * .203, .348, .421, .218, .202, cream, _s3 * .12);
            oval(3.183, .502 + _s3 * .279, .349, .396, .127, .122, cream, _s3 * .082);
            toes(3.52, .502 + _s3 * .293, .728, -1.57, .341);
          }
          kitten(1.064, .546, 1.009, -.078, cream, tan);
        } else if (id === 'A18') {
          // V5 — tucked hind legs at the bend, tail flicked to one side.
          var biscuit = 0xedd1b1,
            mocha = 0x76504b;
          tail(1.71, 2.483, 2.328, .21, -.054, .174, biscuit, mocha);
          oval(.5, 1.497, .323, .416, .935, .319, biscuit, 0, false, function (u, v) {
            return blend(biscuit, milk, .58 - Math.hypot(u, v * 1.42));
          });
          oval(.548, 2.262, .315, .428, .486, .313, biscuit);
          for (var _i19 = 0, _arr16 = [-1, 1]; _i19 < _arr16.length; _i19++) {
            var _s4 = _arr16[_i19];
            oval(.5 + _s4 * .247, 2.128, .447, .211, .392, .203, biscuit, -_s4 * .16);
            oval(.5 + _s4 * .253, 1.868, .573, .154, .161, .119, mocha);
            oval(.5 + _s4 * .221, 1.162, .531, .164, .317, .146, biscuit, _s4 * .14);
            toes(.5 + _s4 * .204, 1.361, .844, _s4 * .17, .632);
          }
          kitten(.5, .745, .991, -.079, biscuit, mocha);
        } else if (id === 'A19') {
          // H6 — rolled onto its back, wrists curled over the chest.
          var blue = 0x8998b7;
          oval(1, 1.655, .347, .766, 1.105, .339, blue);
          oval(1, 1.755, .572, .576, .823, .162, milk);
          for (var _i20 = 0, _arr17 = [-1, 1]; _i20 < _arr17.length; _i20++) {
            var _s5 = _arr17[_i20];
            oval(1 + _s5 * .555, 2.169, .413, .364, .475, .271, blue, _s5 * .304);
            oval(1 + _s5 * .49, 2.395, .492, .232, .318, .193, blue, _s5 * .56);
            oval(1 + _s5 * .559, 1.465, .57, .209, .38, .153, blue, _s5 * .598);
            oval(1 + _s5 * .336, 1.604, .718, .199, .165, .128, milk);
            paw(1 + _s5 * .421, 2.578, 1.248, _s5 * .43);
          }
          kitten(1, .855, 1.56, .079, blue, 0x475273, true);
        } else if (id === 'A20') {
          // P8 — play bow, elbows slightly bent, haunches raised.
          var peach = 0xffb578;
          oval(1.57, .937, .322, 1.24, .71, .306, peach, -.19);
          oval(2.201, .816, .372, .679, .708, .366, peach);
          oval(2.434, 1.32, .331, .379, .506, .292, peach, .29);
          toes(2.28, 1.727, 1.19, .53, .359);
          oval(2.34, .773, .68, .165, .2, .142, 0xe69357, 0, false, undefined, true);
          oval(2.353, 1.021, .71, .161, .151, .138, milk);
          for (var _i21 = 0, _arr18 = [-1, 1]; _i21 < _arr18.length; _i21++) {
            var _s6 = _arr18[_i21];
            oval(.965 + _s6 * .433, 1.801, .323, .311, .762, .268, peach, -_s6 * .08);
            toes(.965 + _s6 * .492, 2.485, 1.777, -_s6 * .096, .482);
          }
          kitten(.96, 1.138, 1.842, -.096, peach, 0xc16e42);
        }
        if (positions.length) return {
          positions: positions,
          indices: indices,
          colors: colors
        };
        var _ref9 = (_id = {
            A01: [0xffab48, 0xc96225],
            A04: [0xf5d49a, 0xc78c60],
            A07: [0xffe6bd, 0x634043],
            A09: [0xbac4d1, 0x596076],
            A10: [0xe39551, 0x94492d],
            A11: [0x988776, 0x463d38],
            A12: [0xffedcb, 0xa96847]
          }[id]) != null ? _id : [0xd9c2a5, 0x8a6b52],
          fur = _ref9[0],
          mark = _ref9[1];
        var point = id === 'A07',
          silver = id === 'A09';
        // Fallback for future shapes without a pose.
        if (!['A04', 'A07', 'A09', 'A10', 'A11', 'A12'].includes(id)) {
          for (var _iterator = _createForOfIteratorHelperLoose(shape.cells), _step; !(_step = _iterator()).done;) {
            var _step$value = _step.value,
              _cx = _step$value[0],
              _cy = _step$value[1];
            oval(_cx + .5, _cy + .5, .32, .42, .38, .30, fur);
          }
          return {
            positions: positions,
            indices: indices,
            colors: colors
          };
        }
        var tee = id === 'A12';
        var _long = point || silver || id === 'A04';
        var x = tee ? 1.5 : .5,
          y = tee || silver ? 1.48 : _long ? .5 : .52;
        var r = _long ? 1.04 : .93;
        var sock = point ? mark : milk;
        if (tee) {
          // Outstretched paws across the bar, head in the stem.
          oval(1.5, .62, .34, .51, .6, .3, fur);
          for (var _i22 = 0, _arr19 = [-1, 1]; _i22 < _arr19.length; _i22++) {
            var _side4 = _arr19[_i22];
            oval(1.5 + _side4 * .67, .48, .33, .75, .32, .28, fur);
            oval(1.5 + _side4 * 1.2, .55, .38, .24, .23, .2, mark);
            oval(1.5 + _side4 * .85, .42, .57, .071, .19, .058, mark);
          }
        } else if (id === 'A11') {
          oval(.5, 1.5, .3, .39, 1.26, .31, fur);
          oval(1, 2.49, .32, .88, .36, .29, fur);
          oval(1.55, 2.48, .53, .39, .16, .14, mark, -.32);
          oval(1.69, 2.43, .58, .2, .15, .13, milk, -.32);
          for (var _i23 = 0; _i23 < 3; _i23++) oval(.36, 1.16 + _i23 * .28, .57, .19, .06, .06, mark);
        } else if (id === 'A10') {
          oval(1.78, .49, .32, 1.59, .409, .31, fur);
          oval(3.41, .54, .37, .53, .18, .16, mark, .27);
          oval(3.77, .64, .42, .17, .15, .14, milk);
          for (var _i24 = 0; _i24 < 5; _i24++) oval(1.14 + _i24 * .37, .32, .56, .08, .2, .07, mark, -.25);
        } else if (silver) {
          oval(2.34, .49, .33, .55, .39, .32, fur);
          oval(1.69, .54, .34, .59, .4, .32, fur);
          oval(1.49, 1, .33, .365, .68, .33, fur, .18);
          oval(1.12, 1.46, .34, .65, .38, .31, fur);
          oval(2.65, .75, .46, .28, .14, .14, mark, -.2);
          for (var _i25 = 0; _i25 < 3; _i25++) oval(1.64 + _i25 * .27, .39, .594, .066, .19, .07, mark, -.25);
          oval(.95, 1.73, .36, .48, .13, .14, fur, -.1);
          oval(1.29, 1.69, .39, .16, .13, .13, milk);
          oval(2.23, .72, .49, .29, .14, .15, fur, .12);
          oval(2.07, .75, .51, .14, .12, .15, milk);
          oval(1.65, .96, .6, .155, .047, .055, mark, .22);
          oval(1.62, 1.12, .6, .135, .042, .055, mark, .22);
        } else if (point) {
          oval(.51, 1.04, .36, .4, .76, .34, fur);
          oval(.7, 1.49, .35, .59, .4, .32, fur);
          oval(1.29, 1.5, .28, .55, .33, .26, fur);
          oval(1.65, 1.66, .34, .24, .17, .16, mark);
          oval(1.36, 1.29, .54, .52, .135, .15, mark, .03);
          oval(.93, 1.38, .59, .235, .135, .145, mark, -.55);
          oval(.31, 1.28, .615, .15, .31, .135, fur, .17);
          oval(.27, 1.48, .65, .135, .16, .12, mark);
        } else {
          var end = _long ? 1.45 : .5;
          oval((end + .5) / 2, .45, .28, _long ? .85 : .43, .37, .27, fur);
          oval(end + .15, .73, .32, .27, .12, .13, mark, -.35);
          if (_long) for (var _i26 = 0; _i26 < 3; _i26++) oval(1.11 + _i26 * .22, .28, .5, .055, .13, .055, mark);
        }
        for (var _i27 = 0, _arr20 = [-1, 1]; _i27 < _arr20.length; _i27++) {
          var _side5 = _arr20[_i27];
          oval(x + _side5 * .19 * r, y + .34 * r, .34, .125 * r, .115 * r, .125, sock);
          oval(x + _side5 * .257 * r, y - .205 * r, .57, .15 * r, .215 * r, .125, point ? mark : fur, _side5 * .39, true);
          oval(x + _side5 * .262 * r, y - .226 * r, .624, .089 * r, .144 * r, .086, pink, _side5 * .39, true);
        }
        oval(x, y, .56, .399 * r, .337 * r, .29, fur);
        if (point) oval(x, y + .06, .705, .328, .267, .18, mark);
        for (var _i28 = 0, _arr21 = [-1, 1]; _i28 < _arr21.length; _i28++) {
          var _side6 = _arr21[_i28];
          var _ex = x + _side6 * .16 * r;
          oval(_ex, y + .036, .835, .061 * r, .077 * r, .061, ink);
          oval(_ex - .016, y + .011, .895, .019, .021, .012, 0xffffff);
          oval(x + _side6 * .062 * r, y + .15 * r, .817, .103 * r, .084 * r, .057, point ? 0xb68e79 : sock);
          oval(x + _side6 * .265 * r, y + .124 * r, .753, .053 * r, .024 * r, .021, pink);
        }
        oval(x, y + .12 * r, .88, .044 * r, .032 * r, .024, pink);
        if (silver || id === 'A01' || id === 'A04') {
          for (var _i29 = 0, _arr22 = [-1, 0, 1]; _i29 < _arr22.length; _i29++) {
            var _i30 = _arr22[_i29];
            oval(x + _i30 * .096 * r, y - .191 * r, .795, .032 * r, .092 * r, .035, mark, _i30 * .2);
          }
        }
        return {
          positions: positions,
          indices: indices,
          colors: colors
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/CatPreview.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './MeadowPreview.ts', './loadLoaf.ts', './shape.ts', './config.ts', './catMesh.ts', './bundled.generated.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Node, director, Camera, Color, profiler, view, Material, MeshRenderer, utils, meadowPreview, bakedCats, loadLoaf, shapeCells, SHAPE_BY_ID, catShapes, renderCatMesh, LEVELS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      director = module.director;
      Camera = module.Camera;
      Color = module.Color;
      profiler = module.profiler;
      view = module.view;
      Material = module.Material;
      MeshRenderer = module.MeshRenderer;
      utils = module.utils;
    }, function (module) {
      meadowPreview = module.meadowPreview;
    }, function (module) {
      bakedCats = module.bakedCats;
      loadLoaf = module.loadLoaf;
    }, function (module) {
      shapeCells = module.shapeCells;
    }, function (module) {
      SHAPE_BY_ID = module.SHAPE_BY_ID;
    }, function (module) {
      catShapes = module.catShapes;
      renderCatMesh = module.renderCatMesh;
    }, function (module) {
      LEVELS = module.LEVELS;
    }],
    execute: function () {
      exports('previewCats', previewCats);
      cclegacy._RF.push({}, "eccb2RiI0VPspwKdO90XmOO", "CatPreview", undefined);

      // Opt-in Web inspection scene. No game session, save or platform initialization.
      function previewCats(query) {
        var closed = false;
        var close;
        var ids = query.get('cats') === 'L014' ? bakedCats : ['A01'];
        void Promise.all(ids.map(loadLoaf)).then(function () {
          if (!closed) close = startPreview(query);
        });
        return function () {
          closed = true;
          close == null || close();
        };
      }
      function startPreview(query) {
        if (query.get('cats') === 'L001') return meadowPreview(query);
        var root = new Node('CatStudyL014');
        director.getScene().addChild(root);
        var camera = root.addComponent(Camera);
        camera.projection = Camera.ProjectionType.ORTHO;
        camera.priority = 100;
        camera.clearColor = new Color(216, 235, 194, 255);
        root.setPosition(0, 0, 12);
        profiler.hideStats();
        var level = LEVELS.find(function (l) {
          return l.id === 'L014';
        });
        var gallery = query.get('cats') === 'poses';
        var cols = gallery ? 3 : level.cols,
          rows = gallery ? 6 : level.rows;
        var size = view.getVisibleSize();
        camera.orthoHeight = Math.max(rows + .45, (cols + .45) * size.height / size.width) / 2;
        var material = new Material();
        material.initialize({
          effectName: 'builtin-unlit',
          defines: {
            USE_VERTEX_COLOR: true
          }
        });
        var meshes = [];
        function draw(name, x, y, data) {
          var node = new Node(name);
          root.addChild(node);
          node.setPosition(x - cols / 2, rows / 2 - y, -10);
          for (var i = 1; i < data.positions.length; i += 3) data.positions[i] *= -1;
          var renderer = node.addComponent(MeshRenderer);
          var mesh = utils.createMesh(data);
          meshes.push(mesh);
          renderer.mesh = mesh;
          renderer.setMaterial(material, 0);
        }
        var floor = {
          positions: [],
          indices: [],
          colors: []
        };
        function rect(x, y, w, h, z, rgb) {
          var a = floor.positions.length / 3;
          floor.positions.push(x, y, z, x + w, y, z, x + w, y + h, z, x, y + h, z);
          floor.indices.push(a, a + 2, a + 1, a, a + 3, a + 2);
          for (var i = 0; i < 4; i++) floor.colors.push((rgb >> 16) / 255, (rgb >> 8 & 255) / 255, (rgb & 255) / 255, 1);
        }
        if (!gallery) level.mask.forEach(function (row, y) {
          return row.split('').forEach(function (cell, x) {
            rect(x + .01, y + .01, .98, .98, -.03, cell === '#' ? 0x79bebe : 0xbad993);
          });
        });
        // Soft contact shadows stay inside each occupied cell, independent of the footprint.
        function shadow(x, y) {
          var start = floor.positions.length / 3;
          floor.positions.push(x, y, .005);
          floor.colors.push(.29, .4, .24, 1);
          for (var i = 0; i < 24; i++) {
            var a = i * Math.PI / 12;
            floor.positions.push(x + .46 * Math.cos(a), y + .46 * Math.sin(a), .005);
            floor.colors.push(148 / 255, 182 / 255, 122 / 255, 1);
            floor.indices.push(start, start + 1 + (i + 1) % 24, start + 1 + i);
          }
        }
        function place(uid, id, rotation, x, y) {
          var cells = shapeCells(SHAPE_BY_ID.get(catShapes[id]), rotation);
          var _loop = function _loop() {
            var _step$value = _step.value,
              u = _step$value[0],
              v = _step$value[1];
            var gap = function gap(dx, dy) {
              return query.has('grid') || !cells.some(function (_ref) {
                var a = _ref[0],
                  b = _ref[1];
                return a === u + dx && b === v + dy;
              }) ? .035 : 0;
            };
            var l = gap(-1, 0),
              t = gap(0, -1);
            rect(x + u + l, y + v + t, 1 - l - gap(1, 0), 1 - t - gap(0, 1), 0, 0x94b67a);
            shadow(x + u + .5, y + v + .5);
          };
          for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
            _loop();
          }
          draw(uid, x, y, renderCatMesh(id, rotation));
        }
        if (gallery) {
          var r = Number(query.get('rot')) & 3;
          place('A01', 'A01', r, 1, 0);
          place('A07', 'A07', r, .5, 1.15);
          place('A09', 'A09', r, r % 2 ? .5 : 0, 3.3 - r % 2 * .15);
        } else {
          var _loop2 = function _loop2() {
            var p = _step2.value;
            if (query.has('lift') && p.uid === 'L014-03') return 1; // continue
            var animal = level.animals.find(function (a) {
              return a.uid === p.uid;
            });
            place.apply(void 0, [p.uid, animal.animalId, p.rotation].concat(p.anchor));
          };
          for (var _iterator2 = _createForOfIteratorHelperLoose(level.solutions[0]), _step2; !(_step2 = _iterator2()).done;) {
            if (_loop2()) continue;
          }
        }
        draw('Footprints', 0, 0, floor);
        return function () {
          root.destroy();
          meshes.forEach(function (mesh) {
            return mesh.destroy();
          });
          material.destroy();
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/CatRenderer.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './catMesh.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _asyncToGenerator, _regeneratorRuntime, cclegacy, director, Color, Node, DirectionalLight, resources, JsonAsset, Prefab, RenderTexture, Camera, SpriteFrame, Rect, Size, Director, Material, utils, MeshRenderer, instantiate, SkeletalAnimation, Vec3, renderCatMesh;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
      director = module.director;
      Color = module.Color;
      Node = module.Node;
      DirectionalLight = module.DirectionalLight;
      resources = module.resources;
      JsonAsset = module.JsonAsset;
      Prefab = module.Prefab;
      RenderTexture = module.RenderTexture;
      Camera = module.Camera;
      SpriteFrame = module.SpriteFrame;
      Rect = module.Rect;
      Size = module.Size;
      Director = module.Director;
      Material = module.Material;
      utils = module.utils;
      MeshRenderer = module.MeshRenderer;
      instantiate = module.instantiate;
      SkeletalAnimation = module.SkeletalAnimation;
      Vec3 = module.Vec3;
    }, function (module) {
      renderCatMesh = module.renderCatMesh;
    }],
    execute: function () {
      cclegacy._RF.push({}, "3ffe5VonpZEA6zBXGHFBV72", "CatRenderer", undefined);
      // Render each orthographic model into a SpriteFrame. The shared UI handles
      // rotation, scaling, drag order and modal occlusion exactly as it does for the
      // illustrated pieces. Live models keep their render camera running so the
      // selected skeletal clip loops without touching the 2D board code.
      var CAT_LAYER = 1 << 14;
      var PIXELS_PER_CELL = 240;
      var SLOT_SPACING = 100;
      var CatRenderer = exports('CatRenderer', /*#__PURE__*/function () {
        var _proto = CatRenderer.prototype;
        // Preloading another level must not leave its offscreen cameras running.
        _proto.showOnly = function showOnly(ids) {
          this.visible = new Set(ids);
          for (var _iterator = _createForOfIteratorHelperLoose(this.models), _step; !(_step = _iterator()).done;) {
            var _step$value = _step.value,
              id = _step$value[0],
              live = _step$value[1];
            live.stage.active = this.visible.has(id);
          }
        };
        function CatRenderer() {
          this.material = new Material();
          this.meshes = new Map();
          this.textures = [];
          this.pending = new Set();
          this.models = new Map();
          this.loading = new Map();
          this.views = void 0;
          this.lightNode = void 0;
          this.slot = 0;
          this.destroyed = false;
          this.visible = void 0;
          this.material.initialize({
            effectName: 'builtin-unlit',
            defines: {
              USE_VERTEX_COLOR: true
            }
          });
        }

        /**
         * Load the selected GLB and start its skeletal clip. Returns false when the
         * scene has no model for this animal so the caller can use its old fallback.
         */
        _proto.prepare = function prepare(id, meta) {
          var _this = this;
          if (this.destroyed || !meta) return Promise.resolve(false);
          if (this.models.has(id)) return Promise.resolve(true);
          var pending = this.loading.get(id);
          if (pending) return pending;
          var task = this.createModel(id, meta).then(function (live) {
            var _this$visible$has, _this$visible;
            if (!live) return false;
            if (_this.destroyed) {
              live.frame.destroy();
              live.stage.destroy();
              live.texture.destroy();
              return false;
            }
            live.stage.active = (_this$visible$has = (_this$visible = _this.visible) == null ? void 0 : _this$visible.has(id)) != null ? _this$visible$has : true;
            _this.models.set(id, live);
            return true;
          })["catch"](function (error) {
            console.warn('[catModel] 加载失败', id, error);
            return false;
          })["finally"](function () {
            _this.loading["delete"](id);
          });
          this.loading.set(id, task);
          return task;
        };
        _proto.createModel = /*#__PURE__*/function () {
          var _createModel = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(id, meta) {
            var views, view, prefab, stage, model, animation, texture, target, cameraNode, camera, frame;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  _context.next = 2;
                  return this.loadViews();
                case 2:
                  views = _context.sent;
                  view = views[id];
                  if (view) {
                    _context.next = 6;
                    break;
                  }
                  return _context.abrupt("return", null);
                case 6:
                  _context.next = 8;
                  return this.loadPrefab(id);
                case 8:
                  prefab = _context.sent;
                  if (!(!prefab || this.destroyed)) {
                    _context.next = 11;
                    break;
                  }
                  return _context.abrupt("return", null);
                case 11:
                  stage = new Node('CatModel-' + id);
                  director.getScene().addChild(stage);
                  stage.setPosition(1000 + this.slot++ * SLOT_SPACING, 0, 0);
                  model = instantiate(prefab);
                  stage.addChild(model);
                  this.paintLayer(model, CAT_LAYER);
                  animation = model.getComponent(SkeletalAnimation);
                  if (animation) animation.play(view.action);
                  this.ensureLight();
                  texture = new RenderTexture();
                  texture.reset({
                    width: meta.cols * PIXELS_PER_CELL,
                    height: meta.rows * PIXELS_PER_CELL
                  });
                  target = new Vec3(stage.position.x + view.focus[0], stage.position.y + view.focus[1], stage.position.z + view.focus[2]);
                  cameraNode = new Node('CatCamera');
                  stage.addChild(cameraNode);
                  cameraNode.setWorldPosition(target.x + view.direction[0] * 8, target.y + view.direction[1] * 8, target.z + view.direction[2] * 8);
                  cameraNode.lookAt(target, new Vec3(0, 1, 0));
                  camera = cameraNode.addComponent(Camera);
                  camera.visibility = CAT_LAYER;
                  camera.targetTexture = texture;
                  camera.projection = Camera.ProjectionType.ORTHO;
                  camera.orthoHeight = view.orthoHeight;
                  camera.clearColor = new Color(0, 0, 0, 0);
                  camera.priority = -10;
                  frame = new SpriteFrame();
                  frame.reset({
                    texture: texture,
                    rect: new Rect(0, 0, meta.cols * PIXELS_PER_CELL, meta.rows * PIXELS_PER_CELL),
                    originalSize: new Size(meta.cols * PIXELS_PER_CELL, meta.rows * PIXELS_PER_CELL)
                  });
                  return _context.abrupt("return", {
                    stage: stage,
                    texture: texture,
                    frame: frame
                  });
                case 37:
                case "end":
                  return _context.stop();
              }
            }, _callee, this);
          }));
          function createModel(_x, _x2) {
            return _createModel.apply(this, arguments);
          }
          return createModel;
        }() /** One soft directional light is shared by every model camera. */;
        _proto.ensureLight = function ensureLight() {
          if (this.lightNode || this.destroyed) return;
          var scene = director.getScene();
          // Boot's HDR ambient colours are black. A second directional light
          // replaces the key in Creator, so use the sky and ground for fill.
          var ambient = scene.globals.ambient;
          ambient.skyLightingColor = new Color(255, 248, 243);
          ambient.groundLightingColor = new Color(222, 202, 204);
          ambient.skyIllum = 15000;
          var node = new Node('CatDirectionalLight');
          scene.addChild(node);
          node.setRotationFromEuler(-32, 24, 0);
          var light = node.addComponent(DirectionalLight);
          light.color = new Color(255, 250, 242, 255);
          light.illuminance = 76000;
          this.lightNode = node;
        };
        _proto.loadViews = function loadViews() {
          if (!this.views) {
            this.views = new Promise(function (resolve) {
              resources.load('art/cat-views', JsonAsset, function (error, asset) {
                if (error || !(asset != null && asset.json)) {
                  console.warn('[catModel] 相机配置加载失败', error);
                  resolve({});
                  return;
                }
                resolve(asset.json);
              });
            });
          }
          return this.views;
        };
        _proto.loadPrefab = function loadPrefab(id) {
          return new Promise(function (resolve) {
            resources.load("models/" + id + "/" + id, Prefab, function (error, asset) {
              if (error || !asset) {
                console.warn('[catModel] 动画资源加载失败', id, error);
                resolve(null);
                return;
              }
              resolve(asset);
            });
          });
        };
        _proto.paintLayer = function paintLayer(node, layer) {
          node.layer = layer;
          for (var _iterator2 = _createForOfIteratorHelperLoose(node.children), _step2; !(_step2 = _iterator2()).done;) {
            var child = _step2.value;
            this.paintLayer(child, layer);
          }
        };
        _proto.liveFrame = function liveFrame(id) {
          var _this$models$get$fram, _this$models$get;
          return (_this$models$get$fram = (_this$models$get = this.models.get(id)) == null ? void 0 : _this$models$get.frame) != null ? _this$models$get$fram : null;
        };
        _proto.frame = function frame(id, meta) {
          var _this2 = this;
          var live = this.models.get(id);
          if (live) return live.frame;
          if (!meta && id !== 'friends') return null;
          var _ref = meta != null ? meta : {
              cols: 4,
              rows: 2
            },
            cols = _ref.cols,
            rows = _ref.rows;
          var stage = new Node('CatModel-' + id);
          director.getScene().addChild(stage);
          this.pending.add(stage);
          // Separate simultaneous loads spatially so each camera sees only its model.
          stage.setPosition(1000 + this.slot++ * SLOT_SPACING, 0, 0);
          var texture = new RenderTexture();
          this.textures.push(texture);
          texture.reset({
            width: cols * PIXELS_PER_CELL,
            height: rows * PIXELS_PER_CELL
          });
          var camera = stage.addComponent(Camera);
          camera.visibility = CAT_LAYER;
          camera.targetTexture = texture;
          camera.projection = Camera.ProjectionType.ORTHO;
          camera.orthoHeight = rows / 2;
          camera.clearColor = new Color(0, 0, 0, 0);
          camera.priority = -10;
          var add = function add(animal, x, y, scale) {
            var mesh = _this2.meshes.get(animal);
            if (!mesh) {
              var data = renderCatMesh(animal, 0);
              for (var i = 1; i < data.positions.length; i += 3) data.positions[i] *= -1;
              mesh = utils.createMesh(data);
              _this2.meshes.set(animal, mesh);
            }
            var node = new Node(animal);
            node.layer = CAT_LAYER;
            stage.addChild(node);
            node.setPosition(x, y, -10);
            node.setScale(scale, scale, 1);
            var renderer = node.addComponent(MeshRenderer);
            renderer.mesh = mesh;
            renderer.setMaterial(_this2.material, 0);
          };
          if (id === 'friends') {
            add('A04', -2, .62, .68);
            add('A08', -.52, .94, .82);
            add('A01', .92, .42, .98);
          } else {
            add(id, -cols / 2, rows / 2, 1);
          }
          var frame = new SpriteFrame();
          frame.reset({
            texture: texture,
            rect: new Rect(0, 0, cols * PIXELS_PER_CELL, rows * PIXELS_PER_CELL),
            originalSize: new Size(cols * PIXELS_PER_CELL, rows * PIXELS_PER_CELL)
          });
          director.once(Director.EVENT_AFTER_DRAW, function () {
            if (_this2.pending["delete"](stage)) stage.destroy();
          });
          return frame;
        };
        _proto.destroy = function destroy() {
          var _this$lightNode;
          this.destroyed = true;
          this.pending.forEach(function (stage) {
            return stage.destroy();
          });
          this.pending.clear();
          for (var _iterator3 = _createForOfIteratorHelperLoose(this.models.values()), _step3; !(_step3 = _iterator3()).done;) {
            var live = _step3.value;
            live.stage.destroy();
            live.texture.destroy();
          }
          this.models.clear();
          (_this$lightNode = this.lightNode) == null || _this$lightNode.destroy();
          this.lightNode = undefined;
          this.meshes.forEach(function (mesh) {
            return mesh.destroy();
          });
          this.meshes.clear();
          this.textures.forEach(function (texture) {
            return texture.destroy();
          });
          this.textures.length = 0;
          this.material.destroy();
        };
        return CatRenderer;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/clock.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('fixedClock', fixedClock);
      cclegacy._RF.push({}, "43bcbu/m5RJqLJcswFq3jQ2", "clock", undefined);
      /**
       * 注入式时钟（§12.6）。core 不读时钟，时间由调用方传入；app/ui 一律用 Clock。
       */
      var realClock = exports('realClock', {
        now: function now() {
          return Date.now();
        }
      });
      /** 测试用假时钟：固定起点，可手动推进。 */
      function fixedClock(start, stepMs) {
        if (stepMs === void 0) {
          stepMs = 0;
        }
        var current = start;
        return {
          now: function now() {
            return current;
          },
          advance: function advance(ms) {
            current += ms + stepMs;
          },
          set: function set(time) {
            current = time;
          }
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/config.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './bundled.generated.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, SHAPES, ANIMALS, LEVELS, SKINS, STRINGS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      SHAPES = module.SHAPES;
      ANIMALS = module.ANIMALS;
      LEVELS = module.LEVELS;
      SKINS = module.SKINS;
      STRINGS = module.STRINGS;
      var _setter = {};
      _setter.ANIMALS = module.ANIMALS;
      _setter.LEVELS = module.LEVELS;
      _setter.SHAPES = module.SHAPES;
      _setter.SKINS = module.SKINS;
      _setter.STRINGS = module.STRINGS;
      exports(_setter);
    }],
    execute: function () {
      exports({
        animalOfUid: animalOfUid,
        hasString: hasString,
        shapeOfUid: shapeOfUid,
        shapesForLevel: shapesForLevel,
        t: t
      });
      cclegacy._RF.push({}, "20242CH2sRCXai1Qgpxuwzd", "config", undefined);
      var SHAPE_BY_ID = exports('SHAPE_BY_ID', new Map(SHAPES.map(function (s) {
        return [s.id, s];
      })));
      var ANIMAL_BY_ID = exports('ANIMAL_BY_ID', new Map(ANIMALS.map(function (a) {
        return [a.id, a];
      })));
      var LEVEL_BY_ID = exports('LEVEL_BY_ID', new Map(LEVELS.map(function (l) {
        return [l.id, l];
      })));
      var SKIN_BY_ID = exports('SKIN_BY_ID', new Map(SKINS.map(function (s) {
        return [s.id, s];
      })));
      var LEVEL_IDS = exports('LEVEL_IDS', LEVELS.map(function (l) {
        return l.id;
      }));

      /** 某关每个 uid 对应的形状（core 只认 uid）。 */
      function shapesForLevel(level) {
        var out = new Map();
        for (var _iterator = _createForOfIteratorHelperLoose(level.animals), _step; !(_step = _iterator()).done;) {
          var animal = _step.value;
          var def = ANIMAL_BY_ID.get(animal.animalId);
          var shape = def ? SHAPE_BY_ID.get(def.shapeId) : undefined;
          if (shape) out.set(animal.uid, shape);
        }
        return out;
      }
      function shapeOfUid(level, uid) {
        var animal = level.animals.find(function (a) {
          return a.uid === uid;
        });
        if (!animal) return undefined;
        var def = ANIMAL_BY_ID.get(animal.animalId);
        return def ? SHAPE_BY_ID.get(def.shapeId) : undefined;
      }
      function animalOfUid(level, uid) {
        var animal = level.animals.find(function (a) {
          return a.uid === uid;
        });
        return animal ? ANIMAL_BY_ID.get(animal.animalId) : undefined;
      }

      /** 文案：缺 key 返回空串（§14.7；dev 下由调用方打日志）。 */
      function t(key, params) {
        var _STRINGS$key;
        var raw = (_STRINGS$key = STRINGS[key]) != null ? _STRINGS$key : '';
        if (!params) return raw;
        return raw.replace(/\{(\w+)\}/g, function (_, name) {
          var _params$name;
          return String((_params$name = params[name]) != null ? _params$name : '');
        });
      }
      function hasString(key) {
        return key in STRINGS;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/constants.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "d3247rTb/xGUYqDaHiDAACA", "constants", undefined);
      /**
       * 数值常量（§12.5）。所有魔法数集中在此，逻辑代码不得自造。
       */

      // —— 经济 ——
      var MAX_STAMINA = exports('MAX_STAMINA', 5);
      var STAMINA_REGEN_SEC = exports('STAMINA_REGEN_SEC', 1800);
      var FREE_UNDO = exports('FREE_UNDO', 3);
      var AD04_UNDO_GRANT = exports('AD04_UNDO_GRANT', 3);
      var FREE_HINT = exports('FREE_HINT', 100);
      var UNDO_STACK_MAX = exports('UNDO_STACK_MAX', 20);
      var SKIN_PRICE_LEAVES = exports('SKIN_PRICE_LEAVES', 80);
      var ACCESSORY_PRICE_LEAVES = exports('ACCESSORY_PRICE_LEAVES', 50);
      var CHAPTER_CHEST_RATIO = exports('CHAPTER_CHEST_RATIO', 0.8);
      var DAILY_LOGIN_STAMINA_BONUS = exports('DAILY_LOGIN_STAMINA_BONUS', 3);

      // —— 交互 ——
      var SNAP_RATIO = exports('SNAP_RATIO', 0.4);
      var TAP_MAX_MS = exports('TAP_MAX_MS', 220);
      var LONG_PRESS_MS = exports('LONG_PRESS_MS', 300);
      var DRAG_THRESHOLD_PX = exports('DRAG_THRESHOLD_PX', 8);
      var ROTATE_MS = exports('ROTATE_MS', 90);
      var PLACE_BOUNCE_MS = exports('PLACE_BOUNCE_MS', 150);
      var SETTLE_DELAY_MS = exports('SETTLE_DELAY_MS', 400);
      var WIN_ANIM_MS = exports('WIN_ANIM_MS', 400);
      var HINT_DURATION_MS = exports('HINT_DURATION_MS', 5000);
      var ROTATE_QUEUE_MAX = exports('ROTATE_QUEUE_MAX', 2);
      var RESULT_BUTTON_GUARD_MS = exports('RESULT_BUTTON_GUARD_MS', 500);

      // —— 布局 ——
      var DESIGN_WIDTH = exports('DESIGN_WIDTH', 750);
      var DESIGN_HEIGHT = exports('DESIGN_HEIGHT', 1334);
      var MIN_CELL_PX = exports('MIN_CELL_PX', 32);
      var MAX_CELL_PX = exports('MAX_CELL_PX', 180);
      var BOARD_AREA_W = exports('BOARD_AREA_W', 690);
      var BOARD_AREA_H = exports('BOARD_AREA_H', 810);
      var TRAY_SLOTS_PER_ROW = exports('TRAY_SLOTS_PER_ROW', 8);
      var TRAY_ROWS = exports('TRAY_ROWS', 2);
      var TRAY_PAGE_SIZE = exports('TRAY_PAGE_SIZE', TRAY_SLOTS_PER_ROW * TRAY_ROWS);

      // —— 棋盘 / 关卡约束 ——
      var MAX_GRID_CELLS = exports('MAX_GRID_CELLS', 240);
      var MAX_CELL_ASPECT = exports('MAX_CELL_ASPECT', 1.4);
      var BBOX_FILL_RATIO = exports('BBOX_FILL_RATIO', 1.35);
      var MAX_LEVEL_ANIMALS = exports('MAX_LEVEL_ANIMALS', 24);
      var MAX_INSTANCES_PER_ANIMAL = exports('MAX_INSTANCES_PER_ANIMAL', 4);
      var SOLUTIONS_MAX = exports('SOLUTIONS_MAX', 3);
      var SOLVER_NODE_LIMIT = exports('SOLVER_NODE_LIMIT', 2000000);
      var SOLVER_TIME_LIMIT_MS = exports('SOLVER_TIME_LIMIT_MS', 10000);
      var SOLUTION_COUNT_CAP = exports('SOLUTION_COUNT_CAP', 10000);
      /**
       * 生成/校验难度评分时使用的解数截断值。
       * TODO(doc-gap): 文档 §13.4 写 10_000；MVP 的 9 种简单形状在 N≥8 时解数远超 10_000，
       * 精确计数代价过高，故统一截断到 256（难度评分与校验器使用同一口径）。
       */
      var SOLVER_SOLUTION_CAP = exports('SOLVER_SOLUTION_CAP', 256);

      // —— 广告 ——
      var ADS_GLOBAL_DAILY_LIMIT = exports('ADS_GLOBAL_DAILY_LIMIT', 12);
      var AD_FAIL_DISABLE_COUNT = exports('AD_FAIL_DISABLE_COUNT', 3);
      var REWARDED_SIMULATED_SHOW_MS = exports('REWARDED_SIMULATED_SHOW_MS', 800);

      // —— 时钟 ——
      var CLOCK_ROLLBACK_TOLERANCE_MS = exports('CLOCK_ROLLBACK_TOLERANCE_MS', 3600000);

      // —— 存档 ——
      var SAVE_KEY = exports('SAVE_KEY', 'save_v1');
      var SAVE_BACKUP_KEY = exports('SAVE_BACKUP_KEY', 'save_backup');
      var TELEMETRY_KEY = exports('TELEMETRY_KEY', 'telemetry_buffer');
      var GUIDE_FLAGS_KEY = exports('GUIDE_FLAGS_KEY', 'guide_flags');
      var TELEMETRY_BUFFER_MAX = exports('TELEMETRY_BUFFER_MAX', 500);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/daily.ts", ['cc', './constants.ts', './save.ts'], function (exports) {
  var cclegacy, CLOCK_ROLLBACK_TOLERANCE_MS, localDateKey, defaultDaily;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CLOCK_ROLLBACK_TOLERANCE_MS = module.CLOCK_ROLLBACK_TOLERANCE_MS;
    }, function (module) {
      localDateKey = module.localDateKey;
      defaultDaily = module.defaultDaily;
    }],
    execute: function () {
      exports('tick', tick);
      cclegacy._RF.push({}, "3962bsNvNdGG55xI0o/QVKY", "daily", undefined);
      function tick(now, save) {
        var clockRollback = false;
        if (now < save.stamina.lastRecoverAt - CLOCK_ROLLBACK_TOLERANCE_MS) {
          save.stamina.lastRecoverAt = now;
          clockRollback = true;
        }
        var today = localDateKey(now);
        var dailyReset = false;
        // 日期只前进：设备时间被调到过去时保留旧计数，等日期追上再重置
        if (today > save.daily.date) {
          save.daily = defaultDaily(today);
          save.daily.loginBonus = false;
          dailyReset = true;
        }
        return {
          save: save,
          clockRollback: clockRollback,
          dailyReset: dailyReset
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/economy.ts", ['cc', './stars.ts'], function (exports) {
  var cclegacy, mergeStars;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      mergeStars = module.mergeStars;
    }],
    execute: function () {
      exports({
        applyClear: applyClear,
        doubleLeaves: doubleLeaves,
        isLevelUnlocked: isLevelUnlocked,
        recordLevelReached: recordLevelReached,
        skinUnlockState: skinUnlockState,
        sumStars: sumStars
      });
      cclegacy._RF.push({}, "c58f9lueOVJ74m065Uu0uXH", "economy", undefined);
      /**
       * 结算奖励（§6.7）：
       * - 首次通关 ×10（挑战模式额外 +5，仅 FULL）；
       * - 重玩按本局星级 3/6/10，且每关每日最多 1 次；
       * - 星级只增不减。
       */
      function applyClear(ctx) {
        var _previous$bestMs, _previous$stars;
        var save = ctx.save,
          level = ctx.level,
          stars = ctx.stars,
          mode = ctx.mode,
          config = ctx.config,
          elapsedMs = ctx.elapsedMs;
        var previous = save.progress[level.id];
        var firstClear = !(previous != null && previous.cleared);
        var bestMs = (_previous$bestMs = previous == null ? void 0 : previous.bestMs) != null ? _previous$bestMs : 0;
        if (mode === 'challenge' && elapsedMs !== undefined) {
          bestMs = bestMs === 0 ? elapsedMs : Math.min(bestMs, elapsedMs);
        }
        var progress = {
          stars: mergeStars((_previous$stars = previous == null ? void 0 : previous.stars) != null ? _previous$stars : 0, stars),
          bestMs: bestMs,
          cleared: true
        };
        var leaves = 0;
        var replayReward = false;
        if (firstClear) {
          leaves = config.leafFirstClear + (mode === 'challenge' ? config.leafChallengeBonus : 0);
        } else if (stars > 0 && !save.daily.replayRewarded.includes(level.id)) {
          var _config$leafReplayByS;
          leaves = (_config$leafReplayByS = config.leafReplayByStars[Math.max(0, Math.min(2, stars - 1))]) != null ? _config$leafReplayByS : 0;
          replayReward = leaves > 0;
          if (replayReward) save.daily.replayRewarded.push(level.id);
        }
        save.progress[level.id] = progress;
        save.wallet.leaves += leaves;
        if (firstClear) save.stats.totalClears += 1;
        save.stats.totalStars = sumStars(save);
        return {
          firstClear: firstClear,
          replayReward: replayReward,
          leaves: leaves,
          progress: progress
        };
      }

      /** AD02：本关叶片奖励 ×2，只作用于当次结算（§6.2）。 */
      function doubleLeaves(save, leaves) {
        var extra = Math.max(0, leaves);
        save.wallet.leaves += extra;
        return extra;
      }
      function sumStars(save) {
        var total = 0;
        for (var _i = 0, _Object$values = Object.values(save.progress); _i < _Object$values.length; _i++) {
          var entry = _Object$values[_i];
          total += entry.stars;
        }
        return total;
      }

      /**
       * 关卡解锁：
       * - 默认解锁「到达过的最高关」及之前的全部关卡（玩到第 N 关就能跳回/跳到第 N 关）；
       * - 历史进度取 `history.highestLevelId` 与已通关关卡推导出的下一关的最大值；
       * - 设置里开启任意跳关后，所有关卡都可进入。
       */
      function isLevelUnlocked(save, levelId, allLevelIds) {
        if (save.settings.freeJump) return true;
        var index = allLevelIds.indexOf(levelId);
        if (index < 0) return false;
        if (index <= 0) return true;
        return index <= highestReachedIndex(save, allLevelIds);
      }

      /** 记录玩家到达的关卡；只增不减，用于把「跳过/到达过」的关卡保存为历史。 */
      function recordLevelReached(save, levelId, allLevelIds) {
        var index = allLevelIds.indexOf(levelId);
        if (index < 0 || index <= highestReachedIndex(save, allLevelIds)) return;
        save.history.highestLevelId = levelId;
      }

      /** 已到达的最高关下标：显式历史与「已通关 N 关推出 N+1 关」取较大值。 */
      function highestReachedIndex(save, allLevelIds) {
        var highest = allLevelIds.indexOf(save.history.highestLevelId);
        for (var i = 0; i < allLevelIds.length; i++) {
          var _save$progress$id;
          var id = allLevelIds[i];
          if (id && ((_save$progress$id = save.progress[id]) == null ? void 0 : _save$progress$id.cleared) === true) highest = Math.max(highest, i + 1);
        }
        return Math.min(highest, allLevelIds.length - 1);
      }
      /** 皮肤解锁条件（§6.3）：通关/星数/叶片全部满足后，再看 1 次 AD05。 */
      function skinUnlockState(save, skin, totalStars) {
        var _save$progress$clearL;
        var clearLevelId = skin.unlock.clearLevel === undefined ? undefined : "L" + String(skin.unlock.clearLevel).padStart(3, '0');
        var conditionsMet = (clearLevelId === undefined || ((_save$progress$clearL = save.progress[clearLevelId]) == null ? void 0 : _save$progress$clearL.cleared) === true) && (skin.unlock.stars === undefined || totalStars >= skin.unlock.stars) && (skin.unlock.leaves === undefined || save.wallet.leaves >= skin.unlock.leaves);
        return {
          conditionsMet: conditionsMet,
          alreadyUnlocked: save.unlocked.skins.includes(skin.id),
          needsAd: skin.unlock.adSlotId === 'AD05'
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GalleryScreen.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts', './BoardView.ts'], function (exports) {
  var _extends, cclegacy, resultRect, emojiOf;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      resultRect = module.resultRect;
    }, function (module) {
      emojiOf = module.emojiOf;
    }],
    execute: function () {
      exports('renderGallery', renderGallery);
      cclegacy._RF.push({}, "c1ff10F0DhCA5lh08uO2IMf", "GalleryScreen", undefined);
      function renderGallery(ui, data) {
        var rows = Math.max(1, Math.ceil(data.animals.length / 4));
        var panel = _extends({}, resultRect(data.layout), {
          y: 200,
          height: 152 + rows * 134 + 110
        });
        ui.panel(panel, data);
        ui.labels.place(0, {
          x: panel.x,
          y: panel.y + 26,
          width: panel.width,
          height: 64
        }, data.textOf('gallery.title'), {
          fontSize: 44,
          color: data.palette.text,
          shadow: data.palette.isDark,
          visibleHeight: ui.visibleHeight
        });
        ui.labels.place(1, {
          x: panel.x,
          y: panel.y + 92,
          width: panel.width,
          height: 40
        }, data.textOf('gallery.progress', {
          done: data.collected.length,
          total: data.animals.length
        }), {
          fontSize: 24,
          color: data.palette.muted,
          visibleHeight: ui.visibleHeight
        });
        var cols = 4;
        var cellW = (panel.width - 60) / cols;
        var cellH = 126;
        data.animals.forEach(function (animal, i) {
          var collected = data.collected.includes(animal.id);
          var row = Math.floor(i / cols);
          var col = i % cols;
          var rect = {
            x: panel.x + 30 + col * cellW + 5,
            y: panel.y + 152 + row * (cellH + 8),
            width: cellW - 10,
            height: cellH
          };
          ui.well(rect, data, 20);
          var artRect = {
            x: rect.x,
            y: rect.y + 8,
            width: rect.width,
            height: 68
          };
          if (!(collected && ui.drawAnimalArt(artRect, animal.id))) {
            var emoji = collected ? emojiOf(animal.id) : '❔';
            ui.labels.place(2 + i * 2, {
              x: rect.x,
              y: rect.y + 12,
              width: rect.width,
              height: 62
            }, emoji, {
              fontSize: 44,
              visibleHeight: ui.visibleHeight
            });
          }
          ui.labels.place(3 + i * 2, {
            x: rect.x,
            y: rect.y + 82,
            width: rect.width,
            height: 38
          }, collected ? animal.name : data.textOf('levelSelect.locked'), {
            fontSize: 22,
            color: collected ? data.palette.text : data.palette.muted,
            visibleHeight: ui.visibleHeight
          });
        });
        ui.button({
          x: panel.x + 30,
          y: panel.y + panel.height - 96,
          width: panel.width - 60,
          height: 80
        }, data.textOf('common.close'), ui.callbacks.onClose, data, 'ghost', 28);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GameEntry.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './CatPreview.ts', './constants.ts', './config.ts', './bundled.generated.ts', './gameState.ts', './index.ts', './boardMath.ts', './viewport.ts', './layout.ts', './BoardView.ts', './animalArt.ts', './TrayView.ts', './HudView.ts', './ScreenView.ts', './LevelEditorView.ts', './inputController.ts', './nodes.ts', './style.ts', './theme.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _asyncToGenerator, _regeneratorRuntime, cclegacy, _decorator, Node, UITransform, view, Component, profiler, resources, JsonAsset, previewCats, DESIGN_WIDTH, DESIGN_HEIGHT, SETTLE_DELAY_MS, HINT_DURATION_MS, t, ANIMAL_BY_ID, SKINS, SHAPES, ANIMALS, LEVELS, ADS, ECONOMY, GameState, configuredSlotsOf, createPlatform, DEV_ENV, wechatEnv, bboxOf, fitViewport, toDesignPoint, boardRect, trayRect, layoutFor, BoardView, setEmojiResolver, useCatModels, showCatModels, galleryAnimals, releaseAnimalArt, loadAnimalArt, TrayView, HudView, ScreenView, LevelEditorView, InputController, newLayer, addGraphics, fillGradient, colorOf, drawPaw, themeFromPalette, darken, lighten, withAlpha;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Node = module.Node;
      UITransform = module.UITransform;
      view = module.view;
      Component = module.Component;
      profiler = module.profiler;
      resources = module.resources;
      JsonAsset = module.JsonAsset;
    }, function (module) {
      previewCats = module.previewCats;
    }, function (module) {
      DESIGN_WIDTH = module.DESIGN_WIDTH;
      DESIGN_HEIGHT = module.DESIGN_HEIGHT;
      SETTLE_DELAY_MS = module.SETTLE_DELAY_MS;
      HINT_DURATION_MS = module.HINT_DURATION_MS;
    }, function (module) {
      t = module.t;
      ANIMAL_BY_ID = module.ANIMAL_BY_ID;
    }, function (module) {
      SKINS = module.SKINS;
      SHAPES = module.SHAPES;
      ANIMALS = module.ANIMALS;
      LEVELS = module.LEVELS;
      ADS = module.ADS;
      ECONOMY = module.ECONOMY;
    }, function (module) {
      GameState = module.GameState;
    }, function (module) {
      configuredSlotsOf = module.configuredSlotsOf;
      createPlatform = module.createPlatform;
      DEV_ENV = module.DEV_ENV;
      wechatEnv = module.wechatEnv;
    }, function (module) {
      bboxOf = module.bboxOf;
    }, function (module) {
      fitViewport = module.fitViewport;
      toDesignPoint = module.toDesignPoint;
    }, function (module) {
      boardRect = module.boardRect;
      trayRect = module.trayRect;
      layoutFor = module.layoutFor;
    }, function (module) {
      BoardView = module.BoardView;
      setEmojiResolver = module.setEmojiResolver;
    }, function (module) {
      useCatModels = module.useCatModels;
      showCatModels = module.showCatModels;
      galleryAnimals = module.galleryAnimals;
      releaseAnimalArt = module.releaseAnimalArt;
      loadAnimalArt = module.loadAnimalArt;
    }, function (module) {
      TrayView = module.TrayView;
    }, function (module) {
      HudView = module.HudView;
    }, function (module) {
      ScreenView = module.ScreenView;
    }, function (module) {
      LevelEditorView = module.LevelEditorView;
    }, function (module) {
      InputController = module.InputController;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
    }, function (module) {
      fillGradient = module.fillGradient;
      colorOf = module.colorOf;
      drawPaw = module.drawPaw;
    }, function (module) {
      themeFromPalette = module.themeFromPalette;
      darken = module.darken;
      lighten = module.lighten;
      withAlpha = module.withAlpha;
    }],
    execute: function () {
      var _dec, _class;
      cclegacy._RF.push({}, "ec35cH/JP9JmrwD8uNOal/s", "GameEntry", undefined);
      var ccclass = _decorator.ccclass;
      var HIDDEN_STAMINA_AD = {
        visible: false,
        enabled: false,
        label: '',
        hint: ''
      };

      /**
       * 平台选择（§11.4）：微信小游戏运行时自动切到 'wechat'，其余环境（编辑器预览 / 浏览器）走 mock。
       * 这样同一份代码既能本地预览，也能直接构建微信包，不需要构建前手改常量；
       * 否则微信包里会误用 mock 存储（内存态，存档不落盘）。
       */
      function detectPlatformName() {
        try {
          var _g$wx;
          var g = globalThis;
          return typeof ((_g$wx = g.wx) == null ? void 0 : _g$wx.getSystemInfoSync) === 'function' ? 'wechat' : 'mock';
        } catch (_unused) {
          return 'mock';
        }
      }
      function loadPlatformEnv(name) {
        if (name === 'mock') return Promise.resolve(DEV_ENV);
        return new Promise(function (resolve) {
          resources.load('env.prod', JsonAsset, function (err, asset) {
            if (err) console.warn('[platform] 微信广告配置加载失败，已关闭广告入口', err);
            resolve(wechatEnv(err ? undefined : asset == null ? void 0 : asset.json));
          });
        });
      }
      var GameEntry = exports('GameEntry', (_dec = ccclass('GameEntry'), _dec(_class = /*#__PURE__*/function (_Component) {
        _inheritsLoose(GameEntry, _Component);
        function GameEntry() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _this.platform = void 0;
          _this.gs = void 0;
          _this.layout = layoutFor(DESIGN_WIDTH, DESIGN_HEIGHT);
          _this.viewport = fitViewport({
            width: DESIGN_WIDTH,
            height: DESIGN_HEIGHT
          });
          _this.root = void 0;
          _this.bg = void 0;
          _this.playLayer = void 0;
          _this.board = void 0;
          _this.tray = void 0;
          _this.hud = void 0;
          _this.screens = void 0;
          _this.editor = null;
          _this.input = void 0;
          _this.elapsedMs = 0;
          _this.pressedHit = null;
          _this.hint = null;
          _this.hintGhosts = [];
          _this.hintUntil = 0;
          _this.toast = null;
          _this.toastUntil = 0;
          _this.adsBusy = false;
          _this.resultShownAt = 0;
          /** 结算是否已被观察到（gs.screen 会在结算瞬间就变成 Result，需要自己打时间戳）。 */
          _this.seenResult = false;
          _this.trayPage = 0;
          _this.booted = false;
          _this.disposed = false;
          _this.bgSignature = '';
          _this.cachedTheme = void 0;
          _this.renderedScreen = null;
          _this.dirty = true;
          _this.dragMoved = false;
          /** Home 上的体力/广告倒计时每秒刷新一次的节流点。 */
          _this.homeTickAt = 0;
          _this.closePreview = void 0;
          return _this;
        }
        var _proto = GameEntry.prototype;
        _proto.onLoad = function onLoad() {
          var _this2 = this;
          if (typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined') {
            var query = new URLSearchParams(location.search);
            if (query.get('cats') === 'L001' || query.get('cats') === 'L014' || query.get('cats') === 'poses') {
              this.closePreview = previewCats(query);
              return;
            }
            if (/\/3d\/(?:index\.html)?$/.test(location.pathname)) {
              useCatModels();
              document.title = '动物排排站 · 3D 猫咪拼图';
            }
          }
          this.root = new Node('GameRoot');
          var transform = this.root.addComponent(UITransform);
          transform.setAnchorPoint(0, 0);
          transform.setContentSize(DESIGN_WIDTH, DESIGN_HEIGHT);
          this.node.addChild(this.root);
          this.fitRoot();
          var bgLayer = newLayer('BgLayer', this.root, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.bg = addGraphics(bgLayer);
          this.playLayer = newLayer('PlayLayer', this.root, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.tray = new TrayView(this.playLayer, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.board = new BoardView(this.playLayer, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.hud = new HudView(this.playLayer, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.input = new InputController({
            boardLayout: function boardLayout() {
              return _this2.board.boardLayout;
            },
            canPlace: function canPlace(uid, rotation, anchor) {
              var _this2$gs$session$can, _this2$gs;
              return (_this2$gs$session$can = (_this2$gs = _this2.gs) == null || (_this2$gs = _this2$gs.session) == null ? void 0 : _this2$gs.canDrop(uid, rotation, anchor)) != null ? _this2$gs$session$can : false;
            },
            isInsideBoard: function isInsideBoard(point) {
              return _this2.insideBoard(point);
            },
            isInsideTray: function isInsideTray(point) {
              return _this2.insideTray(point);
            }
          });
          var callbacks = {
            onContinue: function onContinue() {
              var levelId = _this2.gs.firstUnclearedLevel();
              if (levelId) _this2.startLevel(levelId);
            },
            onOpenLevels: function onOpenLevels() {
              return _this2.gs.goLevelSelect();
            },
            onOpenGallery: function onOpenGallery() {
              _this2.gs.openGallery();
              void _this2.refreshArt(_this2.gs.save.unlocked.gallery);
            },
            onOpenSkins: function onOpenSkins() {
              return _this2.gs.openSkins();
            },
            onOpenSettings: function onOpenSettings() {
              return _this2.gs.openSettings();
            },
            onOpenLevelEditor: function onOpenLevelEditor() {
              return _this2.gs.openLevelEditor();
            },
            onHome: function onHome() {
              _this2.gs.goHome();
              _this2.resultShownAt = 0;
            },
            onStartLevel: function onStartLevel(levelId) {
              return _this2.startLevel(levelId);
            },
            onResume: function onResume() {
              return _this2.gs.resumeGame();
            },
            onRestart: function onRestart() {
              var _this2$gs$currentLeve;
              return _this2.startLevel((_this2$gs$currentLeve = _this2.gs.currentLevelId) != null ? _this2$gs$currentLeve : 'L001');
            },
            onNextLevel: function onNextLevel() {
              var next = _this2.gs.currentLevelId ? _this2.gs.nextLevelIdOf(_this2.gs.currentLevelId) : null;
              if (next) _this2.startLevel(next);else _this2.gs.goLevelSelect();
            },
            onReplay: function onReplay() {
              if (_this2.gs.currentLevelId) _this2.startLevel(_this2.gs.currentLevelId);
            },
            onDoubleAd: function onDoubleAd() {
              void _this2.withAd('AD02');
            },
            onWatchStaminaAd: function onWatchStaminaAd() {
              void _this2.watchStaminaAd();
            },
            onUnlockSkinAd: function onUnlockSkinAd(skinId) {
              _this2.gs.selectSkinForUnlock(skinId);
              void _this2.withAd('AD05');
            },
            onEquipSkin: function onEquipSkin(skinId) {
              _this2.gs.equipSkin(skinId);
              _this2.dirty = true;
            },
            onToggleMusic: function onToggleMusic() {
              _this2.gs.save.settings.music = !_this2.gs.save.settings.music;
              _this2.dirty = true;
              _this2.gs.persist();
            },
            onToggleSfx: function onToggleSfx() {
              _this2.gs.save.settings.sfx = !_this2.gs.save.settings.sfx;
              _this2.dirty = true;
              _this2.gs.persist();
            },
            onToggleHaptics: function onToggleHaptics() {
              _this2.gs.save.settings.haptics = !_this2.gs.save.settings.haptics;
              _this2.dirty = true;
              _this2.gs.persist();
            },
            onToggleFreeJump: function onToggleFreeJump() {
              _this2.gs.save.settings.freeJump = !_this2.gs.save.settings.freeJump;
              _this2.dirty = true;
              _this2.gs.persist();
            },
            onResetProgress: function onResetProgress() {
              _this2.gs.resetProgress();
            },
            onClose: function onClose() {
              _this2.gs.goHome();
            }
          };
          this.screens = new ScreenView(this.root, DESIGN_WIDTH, DESIGN_HEIGHT, callbacks);

          // 触摸必须挂在有 UITransform 且铺满设计区的节点上，否则拿不到命中（this.node 只有组件、无尺寸）
          this.root.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
          this.root.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
          this.root.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
          this.root.on(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
        };
        _proto.start = function start() {
          if (!this.closePreview) void this.initialize();
        };
        _proto.initialize = /*#__PURE__*/function () {
          var _initialize = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
            var _this3 = this;
            var name, env, first;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  setEmojiResolver(function (animalId) {
                    var _ANIMAL_BY_ID$get$emo, _ANIMAL_BY_ID$get;
                    return (_ANIMAL_BY_ID$get$emo = (_ANIMAL_BY_ID$get = ANIMAL_BY_ID.get(animalId)) == null ? void 0 : _ANIMAL_BY_ID$get.emoji) != null ? _ANIMAL_BY_ID$get$emo : '🐾';
                  });
                  // 美术是可选增强：加载失败自动回退 emoji，不影响开局
                  // 首页入口和选关角标固定使用这四只动物，不依赖玩家当前关卡。
                  void this.refreshArt(['friends', 'garden', 'A01', 'A04', 'A07', 'A08']);
                  name = detectPlatformName();
                  _context.next = 5;
                  return loadPlatformEnv(name);
                case 5:
                  env = _context.sent;
                  if (!this.disposed) {
                    _context.next = 8;
                    break;
                  }
                  return _context.abrupt("return");
                case 8:
                  this.platform = createPlatform({
                    env: env,
                    name: name
                  });
                  this.platform.onLifecycle({
                    onHide: function onHide() {
                      var _this3$gs;
                      if (_this3.booted) _this3.onTouchCancel();
                      (_this3$gs = _this3.gs) == null || _this3$gs.onHide();
                    },
                    onShow: function onShow() {
                      var _this3$gs2;
                      (_this3$gs2 = _this3.gs) == null || _this3$gs2.onShow();
                      _this3.dirty = true;
                    }
                  });
                  _context.prev = 10;
                  _context.next = 13;
                  return this.platform.init();
                case 13:
                  _context.next = 17;
                  break;
                case 15:
                  _context.prev = 15;
                  _context.t0 = _context["catch"](10);
                case 17:
                  if (!this.disposed) {
                    _context.next = 19;
                    break;
                  }
                  return _context.abrupt("return");
                case 19:
                  this.fitRoot();
                  this.gs = new GameState({
                    platform: this.platform,
                    adsConfig: ADS,
                    economy: ECONOMY,
                    configuredSlots: configuredSlotsOf(env)
                  });
                  _context.next = 23;
                  return this.gs.boot();
                case 23:
                  // 调试构建的帧率面板会挡住底部拼块。
                  profiler == null || profiler.hideStats();
                  if (!this.disposed) {
                    _context.next = 26;
                    break;
                  }
                  return _context.abrupt("return");
                case 26:
                  this.booted = true;
                  first = this.gs.firstUnclearedLevel();
                  if (first) void this.refreshArt(this.levelArt(first));
                  if (this.gs.saveReadOnly) this.showToast(t('toast.saveReadOnly'));
                case 30:
                case "end":
                  return _context.stop();
              }
            }, _callee, this, [[10, 15]]);
          }));
          function initialize() {
            return _initialize.apply(this, arguments);
          }
          return initialize;
        }();
        _proto.levelArt = function levelArt(levelId) {
          var _this$gs$levelOf$anim, _this$gs$levelOf;
          return (_this$gs$levelOf$anim = (_this$gs$levelOf = this.gs.levelOf(levelId)) == null ? void 0 : _this$gs$levelOf.animals.map(function (animal) {
            return animal.animalId;
          })) != null ? _this$gs$levelOf$anim : [];
        };
        _proto.refreshArt = /*#__PURE__*/function () {
          var _refreshArt = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(ids) {
            return _regeneratorRuntime().wrap(function _callee2$(_context2) {
              while (1) switch (_context2.prev = _context2.next) {
                case 0:
                  _context2.next = 2;
                  return loadAnimalArt(ids);
                case 2:
                  _context2.t0 = !_context2.sent;
                  if (_context2.t0) {
                    _context2.next = 5;
                    break;
                  }
                  _context2.t0 = this.disposed;
                case 5:
                  if (!_context2.t0) {
                    _context2.next = 7;
                    break;
                  }
                  return _context2.abrupt("return");
                case 7:
                  this.board.invalidateArt();
                  this.tray.invalidateArt();
                  this.screens.invalidateArt();
                  this.dirty = true;
                case 11:
                case "end":
                  return _context2.stop();
              }
            }, _callee2, this);
          }));
          function refreshArt(_x) {
            return _refreshArt.apply(this, arguments);
          }
          return refreshArt;
        }();
        _proto.prepareLevelArt = /*#__PURE__*/function () {
          var _prepareLevelArt = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3(levelId) {
            var next;
            return _regeneratorRuntime().wrap(function _callee3$(_context3) {
              while (1) switch (_context3.prev = _context3.next) {
                case 0:
                  _context3.next = 2;
                  return this.refreshArt(this.levelArt(levelId));
                case 2:
                  if (!(this.disposed || this.gs.currentLevelId !== levelId)) {
                    _context3.next = 4;
                    break;
                  }
                  return _context3.abrupt("return");
                case 4:
                  next = this.gs.nextLevelIdOf(levelId);
                  if (!next) {
                    _context3.next = 8;
                    break;
                  }
                  _context3.next = 8;
                  return loadAnimalArt(this.levelArt(next));
                case 8:
                case "end":
                  return _context3.stop();
              }
            }, _callee3, this);
          }));
          function prepareLevelArt(_x2) {
            return _prepareLevelArt.apply(this, arguments);
          }
          return prepareLevelArt;
        }();
        _proto.update = function update(dt) {
          if (!this.booted) return;
          this.elapsedMs += dt * 1000;
          // 首页停在原地时也要走体力读条与日切：否则"0 体力 + 广告额度已满"会一直停着，
          // 玩家看不到 30 分钟的恢复倒计时，也看不到跨零点后广告次数的恢复。
          var current = this.gs.screen;
          if ((current === 'Home' || current === 'Result' || current === 'SkinShop') && this.elapsedMs - this.homeTickAt >= 1000) {
            this.homeTickAt = this.elapsedMs;
            if (current === 'Home') this.gs.refreshSave();
            this.dirty = true;
          }
          if (this.pressedHit) this.input.longPress(this.elapsedMs);
          if (this.hint && this.elapsedMs > this.hintUntil) {
            this.hint = null;
            this.hintGhosts = [];
            this.dirty = true;
          }
          if (this.toast && this.elapsedMs > this.toastUntil) {
            this.toast = null;
            this.dirty = true;
          }
          if (this.gs.result && !this.seenResult) {
            this.seenResult = true;
            this.resultShownAt = this.elapsedMs;
          }
          if (!this.gs.result) this.seenResult = false;
          this.screens.tick(dt);
          this.board.tick();
          this.tray.tick();
          var screen = this.displayScreen();
          if (screen !== this.renderedScreen) this.dirty = true;
          if (!this.dirty && !this.dragMoved) return;
          this.renderFrame(screen, !this.dirty);
          this.renderedScreen = screen;
          this.dirty = false;
          this.dragMoved = false;
        }

        // ---------------------------------------------------------------- 渲染
        ;

        _proto.resultPending = function resultPending() {
          if (!this.seenResult) return false;
          return this.gs.screen === 'Result' && this.elapsedMs - this.resultShownAt < SETTLE_DELAY_MS;
        };
        _proto.displayScreen = function displayScreen() {
          if (this.gs.screen === 'Result' && this.resultPending()) return 'Playing';
          return this.gs.screen;
        };
        _proto.palette = function palette() {
          var _this$cachedTheme;
          var skinId = this.gs.save.equipped.skinId;
          if (((_this$cachedTheme = this.cachedTheme) == null ? void 0 : _this$cachedTheme.skinId) !== skinId) {
            var _this$gs$currentSkin;
            var skin = (_this$gs$currentSkin = this.gs.currentSkin()) != null ? _this$gs$currentSkin : SKINS[0];
            this.cachedTheme = {
              skinId: skinId,
              palette: themeFromPalette(skin.palette)
            };
          }
          return this.cachedTheme.palette;
        };
        _proto.renderFrame = function renderFrame(screen, boardOnly) {
          var _this4 = this;
          var palette = this.palette();
          var session = this.gs.session;
          if (!boardOnly) this.renderBackground(palette);
          this.playLayer.active = !!session && (screen === 'Playing' || screen === 'Paused' || screen === 'Result');
          if (!boardOnly) {
            if (session && this.playLayer.active) showCatModels(session.level.animals.map(function (a) {
              return a.animalId;
            }));else if (screen === 'Gallery') showCatModels(this.gs.save.unlocked.gallery);else if (screen === 'Home') showCatModels(['A04', 'A07', 'A01']);else if (screen === 'LevelSelect') showCatModels(['A08', 'A01']);else showCatModels([]);
          }
          if (session && this.playLayer.active) {
            var snapshot = this.input.snapshot;
            var drag = snapshot.phase === 'dragging' && snapshot.uid ? {
              uid: snapshot.uid,
              rotation: snapshot.rotation,
              pixel: snapshot.pixel,
              anchor: snapshot.anchor,
              valid: snapshot.valid
            } : null;
            this.board.render({
              level: session.level,
              placements: session.getPlacements(),
              animalIdOf: function animalIdOf(uid) {
                return _this4.animalIdOf(uid);
              },
              shapeOf: function shapeOf(uid) {
                return session.shapeOf(uid);
              },
              drag: drag,
              hint: this.hint,
              hintGhosts: this.hintGhosts,
              palette: palette,
              layout: this.layout,
              safeTop: 0
            });
            if (boardOnly) return;
            this.tray.render({
              level: session.level,
              placements: session.getPlacements(),
              rotationOf: function rotationOf(uid) {
                return session.rotationOf(uid);
              },
              shapeOf: function shapeOf(uid) {
                return session.shapeOf(uid);
              },
              animalIdOf: function animalIdOf(uid) {
                return _this4.animalIdOf(uid);
              },
              palette: palette,
              layout: this.layout,
              draggingUid: drag == null ? void 0 : drag.uid,
              page: this.trayPage
            });
            this.hud.render({
              levelId: session.level.id,
              stamina: this.gs.stamina,
              leaves: this.gs.leaves,
              undoLeft: session.undoLeft,
              hintsLeft: session.hintsLeft,
              palette: palette,
              layout: this.layout,
              safeTop: 0,
              textOf: t
            });
          }
          this.screens.render(this.buildScreenData(screen, palette));
          this.syncEditor(screen, palette);
        }

        /** 编辑器的创建/显隐跟随 screen；懒创建，避免 gs 尚未 boot 时取调色板。 */;
        _proto.syncEditor = function syncEditor(screen, palette) {
          var _this5 = this,
            _this$editor;
          if (screen === 'LevelEditor') {
            if (!this.editor) {
              this.editor = new LevelEditorView(this.root, DESIGN_WIDTH, DESIGN_HEIGHT, {
                shapes: SHAPES,
                animals: ANIMALS,
                defaultLevelNo: LEVELS.length + 1,
                onClose: function onClose() {
                  return _this5.gs.closeLevelEditor();
                },
                saveFile: function saveFile(name, text) {
                  return _this5.platform.saveFile(name, text);
                }
              }, palette);
            }
            if (!this.editor.active) this.editor.open(palette);
          } else if ((_this$editor = this.editor) != null && _this$editor.active) {
            this.editor.close();
          }
        }

        /**
         * 背景只画一次（配色/尺寸不变就跳过）：
         * 浅格纹和交错的爪印。
         */;
        _proto.renderBackground = function renderBackground(palette) {
          // 交互留在安全区，背景延伸到整个屏幕。
          var size = view.getVisibleSize();
          var _this$viewport = this.viewport,
            left = _this$viewport.left,
            bottom = _this$viewport.bottom,
            scale = _this$viewport.scale;
          var x0 = -left / scale;
          var y0 = -bottom / scale;
          var width = size.width / scale;
          var height = size.height / scale;
          var signature = [palette.bg, palette.accent, palette.panelTop, x0, y0, width, height].join('|');
          if (signature === this.bgSignature) return;
          this.bgSignature = signature;
          var g = this.bg;
          g.clear();
          fillGradient(g, {
            x: x0,
            y: 0,
            width: width,
            height: height
          }, y0 + height, 0, lighten(palette.bg, palette.isDark ? 0.08 : 0.04), darken(palette.bg, palette.isDark ? 0.26 : 0.1));
          // 野餐布格纹
          g.fillColor = colorOf('#fffef0', 29);
          for (var x = x0; x < x0 + width; x += 88) g.rect(x, y0, 44, height);
          for (var y = y0; y < y0 + height; y += 88) g.rect(x0, y, width, 44);
          g.fill();
          for (var row = 0; row < 8; row++) {
            var _x3 = row % 2 ? 46 : DESIGN_WIDTH - 46;
            drawPaw(g, _x3, 90 + row * 166, DESIGN_HEIGHT, 46, withAlpha('#ffffef', 0.45));
          }
        };
        _proto.buildScreenData = function buildScreenData(screen, palette) {
          var _gs$result;
          var gs = this.gs;
          return {
            screen: screen,
            layout: this.layout,
            safeTop: 0,
            palette: palette,
            stamina: gs.stamina,
            leaves: gs.leaves,
            totalStars: gs.totalStars,
            levelIds: gs.levelIds,
            currentLevelId: gs.currentLevelId,
            isUnlocked: function isUnlocked(levelId) {
              return gs.isUnlocked(levelId);
            },
            starsOf: function starsOf(levelId) {
              return gs.starsOf(levelId);
            },
            result: gs.result,
            staminaAd: screen === 'Home' ? this.staminaAdRow() : HIDDEN_STAMINA_AD,
            canDoubleAd: ((_gs$result = gs.result) == null ? void 0 : _gs$result.canDoubleAd) === true && gs.canShowAd('AD02').ok,
            animals: galleryAnimals(),
            collected: gs.save.unlocked.gallery,
            skins: SKINS,
            equippedSkinId: gs.save.equipped.skinId,
            skinRow: function skinRow(skinId) {
              var skin = SKINS.find(function (s) {
                return s.id === skinId;
              });
              if (!skin) {
                return {
                  unlocked: false,
                  equipped: false,
                  canWatchAd: false,
                  conditionsMet: false
                };
              }
              var info = gs.canUnlockSkin(skin);
              return {
                unlocked: info.state.alreadyUnlocked,
                equipped: gs.save.equipped.skinId === skinId,
                canWatchAd: info.canWatchAd,
                conditionsMet: info.state.conditionsMet
              };
            },
            settings: gs.save.settings,
            toast: this.toast,
            adsBusy: this.adsBusy,
            textOf: t
          };
        }

        // ---------------------------------------------------------------- 输入
        ;

        _proto.fitRoot = function fitRoot() {
          var _this$platform;
          var size = view.getVisibleSize();
          this.viewport = fitViewport(size, (_this$platform = this.platform) == null ? void 0 : _this$platform.getSystemInfo());
          var _this$viewport2 = this.viewport,
            scale = _this$viewport2.scale,
            left = _this$viewport2.left,
            bottom = _this$viewport2.bottom;
          this.root.setScale(scale, scale, 1);
          this.root.setPosition(left - size.width / 2, bottom - size.height / 2);
        };
        _proto.toDesign = function toDesign(location) {
          return toDesignPoint(location, this.viewport);
        };
        _proto.insideBoard = function insideBoard(point) {
          var area = boardRect(this.layout, 0);
          return point.x >= area.x && point.x <= area.x + area.width && point.y >= area.y && point.y <= area.y + area.height;
        };
        _proto.insideTray = function insideTray(point) {
          var area = trayRect(this.layout);
          return point.x >= area.x && point.x <= area.x + area.width && point.y >= area.y && point.y <= area.y + area.height;
        };
        _proto.onTouchStart = function onTouchStart(event) {
          if (!this.booted || this.adsBusy) return;
          var point = this.toDesign(event.getUILocation());
          if (this.gs.screen === 'LevelEditor') {
            var _this$editor2;
            (_this$editor2 = this.editor) == null || _this$editor2.touchStart(point);
            return;
          }
          if (this.inputLocked() || this.pressedHit) return;
          if (this.gs.screen === 'Playing') {
            var hudButton = this.hud.hitTest(point);
            if (hudButton) {
              this.onHudButton(hudButton);
              return;
            }
            var hit = this.hitTest(point);
            if (!hit) return;
            this.pressedHit = hit;
            this.input.press(point, hit, this.elapsedMs);
          }
        };
        _proto.onTouchMove = function onTouchMove(event) {
          if (this.gs.screen === 'LevelEditor') return;
          if (!this.pressedHit) return;
          var wasDragging = this.input.isDragging;
          this.input.move(this.toDesign(event.getUILocation()), this.elapsedMs);
          if (this.input.isDragging) {
            if (!wasDragging) this.dirty = true; // 首次拿起要隐藏托盘槽位
            this.dragMoved = true;
          }
        };
        _proto.onTouchEnd = function onTouchEnd(event) {
          if (this.gs.screen === 'LevelEditor') {
            var _this$editor3;
            (_this$editor3 = this.editor) == null || _this$editor3.touchEnd(this.toDesign(event.getUILocation()));
            return;
          }
          if (!this.pressedHit) return;
          if (this.inputLocked()) return this.onTouchCancel();
          this.input.move(this.toDesign(event.getUILocation()), this.elapsedMs);
          var action = this.input.release(this.elapsedMs);
          this.pressedHit = null;
          this.dirty = true;
          this.applyAction(action);
        };
        _proto.onTouchCancel = function onTouchCancel() {
          if (this.gs.screen === 'LevelEditor') {
            var _this$editor4;
            (_this$editor4 = this.editor) == null || _this$editor4.touchCancel();
            return;
          }
          this.dirty = true;
          this.input.cancel();
          this.pressedHit = null;
        };
        _proto.inputLocked = function inputLocked() {
          return this.gs.screen !== 'Playing' || this.resultPending() || this.gs.result !== null;
        };
        _proto.hitTest = function hitTest(point) {
          var session = this.gs.session;
          if (!session) return null;
          for (var _iterator = _createForOfIteratorHelperLoose(this.tray.currentSlots), _step; !(_step = _iterator()).done;) {
            var slot = _step.value;
            if (slot.placed) continue;
            var rect = slot.rect;
            if (point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height) {
              var _shape$rotations$rota;
              var rotation = session.rotationOf(slot.uid);
              var shape = session.shapeOf(slot.uid);
              if (!shape) return null;
              var box = bboxOf((_shape$rotations$rota = shape.rotations[rotation]) != null ? _shape$rotations$rota : shape.cells);
              var width = box.width * this.board.boardLayout.cellSize;
              var height = box.height * this.board.boardLayout.cellSize;
              // 托盘缩略图放大到棋盘尺寸时保持中心不变。
              var grabRect = {
                x: rect.x + (rect.width - width) / 2,
                y: rect.y + (rect.height - height) / 2,
                width: width,
                height: height
              };
              return {
                source: 'tray',
                uid: slot.uid,
                rect: grabRect,
                rotation: rotation
              };
            }
          }
          if (!this.insideBoard(point)) return null;
          var layout = this.board.boardLayout;
          var cellX = Math.floor((point.x - layout.originX) / layout.cellSize);
          var cellY = Math.floor((point.y - layout.originY) / layout.cellSize);
          var _loop = function _loop() {
              var _shape$rotations$plac;
              var _step2$value = _step2.value,
                uid = _step2$value[0],
                placement = _step2$value[1];
              var shape = session.shapeOf(uid);
              if (!shape) return 0; // continue
              var cells = (_shape$rotations$plac = shape.rotations[placement.rotation]) != null ? _shape$rotations$plac : shape.cells;
              var hitCell = cells.some(function (_ref) {
                var cx = _ref[0],
                  cy = _ref[1];
                return placement.anchor[0] + cx === cellX && placement.anchor[1] + cy === cellY;
              });
              if (!hitCell) return 0; // continue
              var box = bboxOf(cells);
              return {
                v: {
                  source: 'board',
                  uid: uid,
                  rect: {
                    x: layout.originX + placement.anchor[0] * layout.cellSize,
                    y: layout.originY + placement.anchor[1] * layout.cellSize,
                    width: box.width * layout.cellSize,
                    height: box.height * layout.cellSize
                  },
                  rotation: placement.rotation
                }
              };
            },
            _ret;
          for (var _iterator2 = _createForOfIteratorHelperLoose(session.getPlacements()), _step2; !(_step2 = _iterator2()).done;) {
            _ret = _loop();
            if (_ret === 0) continue;
            if (_ret) return _ret.v;
          }
          return null;
        };
        _proto.applyAction = function applyAction(action) {
          var session = this.gs.session;
          if (!session) return;
          switch (action.type) {
            case 'place':
              {
                var result = this.gs.place(action.uid, action.rotation, action.anchor);
                if (result.ok) {
                  var _session$level$animal;
                  this.hint = null;
                  this.hintGhosts = [];
                  var animalId = (_session$level$animal = session.level.animals.find(function (a) {
                    return a.uid === action.uid;
                  })) == null ? void 0 : _session$level$animal.animalId;
                  if (animalId) this.gs.collectAnimal(animalId);
                } else {
                  this.showToast(this.errorText(result.error));
                }
                break;
              }
            case 'move':
              {
                var _result = session.move(action.uid, action.anchor);
                if (_result.ok) {
                  this.hint = null;
                  this.hintGhosts = [];
                } else this.showToast(this.errorText(_result.error));
                break;
              }
            case 'rotate':
              {
                var rotated = this.gs.rotate(action.uid);
                if (!rotated.ok && rotated.error) this.showToast(this.errorText(rotated.error));
                break;
              }
            case 'lift':
              this.gs.lift(action.uid);
              break;
          }
        };
        _proto.errorText = function errorText(code) {
          switch (code) {
            case 'OUT_OF_BOUNDS':
              return t('error.outOfBounds');
            case 'TERRAIN':
              return t('error.terrain');
            case 'OCCUPIED':
              return t('error.occupied');
            case 'INVALID_ROTATION':
              return t('error.invalidRotation');
            default:
              return t('ad.unavailable');
          }
        }

        // ---------------------------------------------------------------- 动作
        ;

        _proto.onHudButton = function onHudButton(button) {
          if (button === 'pause') {
            this.gs.pauseGame();
            return;
          }
          if (button === 'undo') {
            void this.doUndo();
            return;
          }
          void this.doHint();
        };
        _proto.doUndo = /*#__PURE__*/function () {
          var _doUndo = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
            var outcome;
            return _regeneratorRuntime().wrap(function _callee4$(_context4) {
              while (1) switch (_context4.prev = _context4.next) {
                case 0:
                  this.dirty = true;
                  outcome = this.gs.undo();
                  if (!outcome.ok) {
                    _context4.next = 4;
                    break;
                  }
                  return _context4.abrupt("return");
                case 4:
                  if (outcome.needAd) {
                    _context4.next = 7;
                    break;
                  }
                  this.showToast(t('toast.undoEmpty'));
                  return _context4.abrupt("return");
                case 7:
                  _context4.next = 9;
                  return this.withAd('AD04');
                case 9:
                  if (!_context4.sent) {
                    _context4.next = 11;
                    break;
                  }
                  this.gs.undo();
                case 11:
                case "end":
                  return _context4.stop();
              }
            }, _callee4, this);
          }));
          function doUndo() {
            return _doUndo.apply(this, arguments);
          }
          return doUndo;
        }();
        _proto.doHint = /*#__PURE__*/function () {
          var _doHint = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5() {
            var outcome, _outcome$ghosts, _again$ghosts, again;
            return _regeneratorRuntime().wrap(function _callee5$(_context5) {
              while (1) switch (_context5.prev = _context5.next) {
                case 0:
                  outcome = this.gs.hint();
                  if (!(outcome.ok && outcome.target)) {
                    _context5.next = 4;
                    break;
                  }
                  this.showHint(outcome.target, (_outcome$ghosts = outcome.ghosts) != null ? _outcome$ghosts : []);
                  return _context5.abrupt("return");
                case 4:
                  if (!outcome.needAd) {
                    _context5.next = 11;
                    break;
                  }
                  _context5.next = 7;
                  return this.withAd('AD03');
                case 7:
                  if (!_context5.sent) {
                    _context5.next = 10;
                    break;
                  }
                  again = this.gs.hint();
                  if (again.ok && again.target) this.showHint(again.target, (_again$ghosts = again.ghosts) != null ? _again$ghosts : []);
                case 10:
                  return _context5.abrupt("return");
                case 11:
                  if (outcome.error === 'NO_HINT') this.showToast(t('toast.hintNoSolution'));
                case 12:
                case "end":
                  return _context5.stop();
              }
            }, _callee5, this);
          }));
          function doHint() {
            return _doHint.apply(this, arguments);
          }
          return doHint;
        }();
        _proto.showHint = function showHint(target, ghosts) {
          if (ghosts === void 0) {
            ghosts = [];
          }
          this.dirty = true;
          this.hint = target;
          this.hintGhosts = ghosts;
          this.hintUntil = this.elapsedMs + HINT_DURATION_MS;
        };
        _proto.startLevel = function startLevel(levelId) {
          var _this6 = this;
          this.dirty = true;
          var result = this.gs.startLevel(levelId);
          if (result.ok) {
            void this.prepareLevelArt(levelId);
            this.resultShownAt = 0;
            this.seenResult = false;
            this.hint = null;
            this.hintGhosts = [];
            this.trayPage = 0;
            return;
          }
          if (result.reason === 'NO_STAMINA') {
            if (this.gs.canShowAd('AD01').ok) {
              void this.withAd('AD01').then(function (ok) {
                if (ok && !_this6.disposed) _this6.startLevel(levelId);
              });
            } else {
              this.showToast(this.staminaAdBlockedText());
            }
            return;
          }
          if (result.reason === 'LOCKED') this.showToast(t('toast.levelLocked'));
        }

        /**
         * 首页体力广告入口。始终占位（体力满时也给出"体力已满"），
         * 额度用尽/广告不可用时保留置灰入口，并在副标题说明体力何时恢复。
         */;
        _proto.staminaAdRow = function staminaAdRow() {
          var offer = this.gs.staminaAdOffer();
          if (offer.decision.ok) {
            return {
              visible: true,
              enabled: true,
              label: t('home.staminaAd', {
                n: this.gs.adRewardAmount('AD01')
              }),
              hint: ''
            };
          }
          var reason = offer.decision.reason;
          if (reason === 'NOT_CONFIGURED') return {
            visible: false,
            enabled: false,
            label: '',
            hint: ''
          };
          if (reason === 'STAMINA_FULL') {
            return {
              visible: true,
              enabled: false,
              label: t('ad.staminaFull'),
              hint: ''
            };
          }
          return {
            visible: true,
            enabled: false,
            label: this.adDenyText(reason),
            hint: this.staminaRecoverText()
          };
        }

        /** "体力 29:59 后恢复 +1"；满体力时为空串。 */;
        _proto.staminaRecoverText = function staminaRecoverText() {
          var remainMs = this.gs.staminaAdOffer().regenRemainMs;
          return remainMs > 0 ? t('home.staminaRecover', {
            time: formatCountdown(remainMs)
          }) : '';
        }

        /** 广告不可用原因 → 准确文案（不再无条件说"看广告可 +3"）。 */;
        _proto.adDenyText = function adDenyText(reason) {
          switch (reason) {
            case 'STAMINA_FULL':
              return t('ad.staminaFull');
            case 'DAILY_LIMIT':
            case 'GLOBAL_LIMIT':
              return t('ad.dailyLimit');
            case 'COOLDOWN':
              return t('ad.cooldown');
            default:
              return t('ad.unavailable');
          }
        };
        _proto.staminaAdBlockedText = function staminaAdBlockedText() {
          var offer = this.gs.staminaAdOffer();
          var label = this.adDenyText(offer.decision.ok ? undefined : offer.decision.reason);
          var recover = this.staminaRecoverText();
          return recover ? label + "\uFF0C" + recover : label;
        };
        _proto.watchStaminaAd = /*#__PURE__*/function () {
          var _watchStaminaAd = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee6() {
            return _regeneratorRuntime().wrap(function _callee6$(_context6) {
              while (1) switch (_context6.prev = _context6.next) {
                case 0:
                  if (this.gs.canShowAd('AD01').ok) {
                    _context6.next = 3;
                    break;
                  }
                  this.showToast(this.staminaAdBlockedText());
                  return _context6.abrupt("return");
                case 3:
                  _context6.next = 5;
                  return this.withAd('AD01');
                case 5:
                case "end":
                  return _context6.stop();
              }
            }, _callee6, this);
          }));
          function watchStaminaAd() {
            return _watchStaminaAd.apply(this, arguments);
          }
          return watchStaminaAd;
        }();
        _proto.withAd = /*#__PURE__*/function () {
          var _withAd = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee7(slotId) {
            var outcome;
            return _regeneratorRuntime().wrap(function _callee7$(_context7) {
              while (1) switch (_context7.prev = _context7.next) {
                case 0:
                  if (!this.adsBusy) {
                    _context7.next = 2;
                    break;
                  }
                  return _context7.abrupt("return", false);
                case 2:
                  this.dirty = true;
                  this.adsBusy = true;
                  _context7.prev = 4;
                  _context7.next = 7;
                  return this.gs.playAd(slotId);
                case 7:
                  outcome = _context7.sent;
                  if (!outcome.rewarded) {
                    this.showToast(outcome.shown && outcome.reason === 'NOT_COMPLETED' ? t('ad.notCompleted') : this.adDenyText(outcome.reason));
                  }
                  return _context7.abrupt("return", outcome.rewarded);
                case 10:
                  _context7.prev = 10;
                  this.adsBusy = false;
                  this.dirty = true;
                  return _context7.finish(10);
                case 14:
                case "end":
                  return _context7.stop();
              }
            }, _callee7, this, [[4,, 10, 14]]);
          }));
          function withAd(_x4) {
            return _withAd.apply(this, arguments);
          }
          return withAd;
        }();
        _proto.showToast = function showToast(text) {
          if (!text) return;
          this.dirty = true;
          this.toast = text;
          this.toastUntil = this.elapsedMs + 2000;
        };
        _proto.onDestroy = function onDestroy() {
          if (this.closePreview) return this.closePreview();
          this.disposed = true;
          this.booted = false;
          releaseAnimalArt();
          this.root.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
          this.root.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
          this.root.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
          this.root.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
        };
        _proto.animalIdOf = function animalIdOf(uid) {
          var _animal$animalId;
          var session = this.gs.session;
          var animal = session == null ? void 0 : session.level.animals.find(function (a) {
            return a.uid === uid;
          });
          return (_animal$animalId = animal == null ? void 0 : animal.animalId) != null ? _animal$animalId : uid;
        };
        return GameEntry;
      }(Component)) || _class));

      /** 毫秒 → `m:ss`（向上取整，避免显示 0:00 却还没恢复）。 */
      function formatCountdown(ms) {
        var total = Math.max(0, Math.ceil(ms / 1000));
        var minutes = Math.floor(total / 60);
        var seconds = total % 60;
        return minutes + ":" + String(seconds).padStart(2, '0');
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gameState.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './stars.ts', './config.ts', './ads.ts', './daily.ts', './economy.ts', './guide.ts', './save.ts', './session.ts', './stamina.ts', './telemetry.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, _asyncToGenerator, _regeneratorRuntime, cclegacy, starsFor, LEVEL_BY_ID, LEVEL_IDS, shapesForLevel, ANIMAL_BY_ID, SKIN_BY_ID, findSlot, AdService, tick, isLevelUnlocked, recordLevelReached, skinUnlockState, applyClear, doubleLeaves, sumStars, pendingGuideFor, completeGuide, writeSave, resetSave, defaultSave, loadSave, Session, regen, spendStamina, staminaRecoverRemainMs, grantStamina, applyLoginBonus, Telemetry;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      starsFor = module.starsFor;
    }, function (module) {
      LEVEL_BY_ID = module.LEVEL_BY_ID;
      LEVEL_IDS = module.LEVEL_IDS;
      shapesForLevel = module.shapesForLevel;
      ANIMAL_BY_ID = module.ANIMAL_BY_ID;
      SKIN_BY_ID = module.SKIN_BY_ID;
    }, function (module) {
      findSlot = module.findSlot;
      AdService = module.AdService;
    }, function (module) {
      tick = module.tick;
    }, function (module) {
      isLevelUnlocked = module.isLevelUnlocked;
      recordLevelReached = module.recordLevelReached;
      skinUnlockState = module.skinUnlockState;
      applyClear = module.applyClear;
      doubleLeaves = module.doubleLeaves;
      sumStars = module.sumStars;
    }, function (module) {
      pendingGuideFor = module.pendingGuideFor;
      completeGuide = module.completeGuide;
    }, function (module) {
      writeSave = module.writeSave;
      resetSave = module.resetSave;
      defaultSave = module.defaultSave;
      loadSave = module.loadSave;
    }, function (module) {
      Session = module.Session;
    }, function (module) {
      regen = module.regen;
      spendStamina = module.spendStamina;
      staminaRecoverRemainMs = module.staminaRecoverRemainMs;
      grantStamina = module.grantStamina;
      applyLoginBonus = module.applyLoginBonus;
    }, function (module) {
      Telemetry = module.Telemetry;
    }],
    execute: function () {
      cclegacy._RF.push({}, "7f5312ZT4NAu7oxERpiB1BK", "gameState", undefined);
      var GameState = exports('GameState', /*#__PURE__*/function () {
        function GameState(options) {
          var _options$clock,
            _options$telemetry,
            _this = this;
          this.platform = void 0;
          this.adsConfig = void 0;
          this.economy = void 0;
          this.clock = void 0;
          this.telemetry = void 0;
          this.ads = void 0;
          this.screen = 'Home';
          this.save = void 0;
          this.session = null;
          this.result = null;
          this.currentLevelId = null;
          /** 皮肤页当前选中的目标皮肤（AD05 用）。 */
          this.pendingSkinId = null;
          this.lastToast = null;
          this.lastSaveResult = {
            ok: true,
            degrade: 'none'
          };
          this.saveReadOnly = false;
          this.guideStep = null;
          this.settled = false;
          this.booted = false;
          this.lastPersisted = null;
          this.platform = options.platform;
          this.adsConfig = options.adsConfig;
          this.economy = options.economy;
          this.clock = (_options$clock = options.clock) != null ? _options$clock : options.platform.clock;
          this.telemetry = (_options$telemetry = options.telemetry) != null ? _options$telemetry : new Telemetry(options.platform.telemetry, true);
          this.save = defaultSave(this.clock.now());
          this.ads = new AdService({
            config: options.adsConfig,
            getSave: function getSave() {
              return _this.save;
            },
            clock: this.clock,
            ads: options.platform.ads,
            configuredSlots: options.configuredSlots,
            telemetry: this.telemetry,
            onPersist: function onPersist() {
              _this.persist();
            },
            hooks: {
              grantStamina: function grantStamina$1(amount) {
                _this.save.stamina = grantStamina(_this.clock.now(), _this.save.stamina, amount);
              },
              grantHint: function grantHint(amount) {
                var _this$session;
                (_this$session = _this.session) == null || _this$session.grantHint(amount);
              },
              grantUndo: function grantUndo(amount) {
                var _this$session2;
                (_this$session2 = _this.session) == null || _this$session2.grantUndo(amount);
              },
              unlockSkin: function unlockSkin(skinId) {
                if (!_this.save.unlocked.skins.includes(skinId)) {
                  _this.save.unlocked.skins.push(skinId);
                  _this.telemetry.track('skin_unlock', {
                    skinId: skinId,
                    source: 'ad'
                  });
                }
              },
              doubleLeaves: function doubleLeaves$1() {
                if (!_this.result || _this.result.doubled) return 0;
                var extra = doubleLeaves(_this.save, _this.result.leaves);
                _this.result.doubled = true;
                _this.result.leaves += extra;
                _this.result.canDoubleAd = false;
                return extra;
              },
              addTime: function addTime() {
                // AD06 仅 FULL；MVP 没有挑战模式入口
              }
            }
          });
        }

        /** Boot：读档 → 日切/回拨 → 首登奖励 → Home（§16.5）。 */
        var _proto = GameState.prototype;
        _proto.boot = /*#__PURE__*/
        function () {
          var _boot = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
            var now, loaded;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  now = this.clock.now();
                  loaded = loadSave(this.platform.storage, now);
                  this.lastPersisted = null;
                  this.save = loaded.save;
                  this.saveReadOnly = loaded.status === 'read-failed';
                  if (this.saveReadOnly) {
                    this.telemetry.track('boot_fail', {
                      stage: 'save_read',
                      errorCode: 'READ_FAILED'
                    });
                  }
                  if (loaded.status === 'reset-unknown-version') {
                    this.telemetry.track('boot_fail', {
                      stage: 'save_reset',
                      errorCode: 'UNKNOWN_VERSION'
                    });
                  }
                  tick(now, this.save);
                  if (!this.save.daily.loginBonus) {
                    this.save.stamina = applyLoginBonus(now, this.save.stamina);
                    this.save.daily.loginBonus = true;
                  }
                  this.save.stamina = regen(now, this.save.stamina);
                  this.persist();
                  this.telemetry.track('app_launch', {
                    platform: this.platform.name,
                    version: '0.1.0',
                    bootMs: 0,
                    coldStart: loaded.status === 'default' || loaded.status === 'reset-unknown-version'
                  });
                  this.screen = 'Home';
                  this.booted = true;
                case 14:
                case "end":
                  return _context.stop();
              }
            }, _callee, this);
          }));
          function boot() {
            return _boot.apply(this, arguments);
          }
          return boot;
        }();
        /** 回到前台/切回首页时刷新（§6.1 调用时机）。 */
        _proto.refreshSave = function refreshSave() {
          var now = this.clock.now();
          tick(now, this.save);
          this.save.stamina = regen(now, this.save.stamina);
        };
        _proto.levelOf = function levelOf(levelId) {
          return LEVEL_BY_ID.get(levelId);
        };
        _proto.isUnlocked = function isUnlocked(levelId) {
          return isLevelUnlocked(this.save, levelId, LEVEL_IDS);
        };
        _proto.starsOf = function starsOf(levelId) {
          var _this$save$progress$l, _this$save$progress$l2;
          return (_this$save$progress$l = (_this$save$progress$l2 = this.save.progress[levelId]) == null ? void 0 : _this$save$progress$l2.stars) != null ? _this$save$progress$l : 0;
        };
        _proto.firstUnclearedLevel = function firstUnclearedLevel() {
          var _LEVEL_IDS;
          for (var _iterator = _createForOfIteratorHelperLoose(LEVEL_IDS), _step; !(_step = _iterator()).done;) {
            var _this$save$progress$i;
            var id = _step.value;
            if (!((_this$save$progress$i = this.save.progress[id]) != null && _this$save$progress$i.cleared)) return this.isUnlocked(id) ? id : null;
          }
          return (_LEVEL_IDS = LEVEL_IDS[LEVEL_IDS.length - 1]) != null ? _LEVEL_IDS : null;
        };
        _proto.nextLevelIdOf = function nextLevelIdOf(levelId) {
          var _LEVEL_IDS2;
          var index = LEVEL_IDS.indexOf(levelId);
          if (index < 0 || index + 1 >= LEVEL_IDS.length) return null;
          return (_LEVEL_IDS2 = LEVEL_IDS[index + 1]) != null ? _LEVEL_IDS2 : null;
        }

        /** 开始/重开一关：先 regen 再扣体力（§6.1 调用顺序硬约束）。 */;
        _proto.startLevel = function startLevel(levelId) {
          var _this2 = this;
          var now = this.clock.now();
          tick(now, this.save);
          this.save.stamina = regen(now, this.save.stamina);
          var level = LEVEL_BY_ID.get(levelId);
          if (!level) return {
            ok: false,
            reason: 'NO_LEVEL'
          };
          if (!this.isUnlocked(levelId)) return {
            ok: false,
            reason: 'LOCKED'
          };
          var spent = spendStamina(this.save.stamina);
          if (!spent.ok) return {
            ok: false,
            reason: 'NO_STAMINA'
          };
          recordLevelReached(this.save, levelId, LEVEL_IDS);
          this.save.stamina = spent.state;
          this.session = new Session({
            level: level,
            shapes: shapesForLevel(level),
            now: function now() {
              return _this2.clock.now();
            },
            mode: 'casual',
            freeUndo: this.economy.freeUndo,
            freeHint: this.economy.freeHint,
            onInvariantBroken: function onInvariantBroken(message) {
              _this2.telemetry.track('level_invariant_broken', {
                levelId: levelId,
                message: message
              });
            }
          });
          this.currentLevelId = levelId;
          this.result = null;
          this.settled = false;
          this.screen = 'Playing';
          this.guideStep = pendingGuideFor(this.save, levelId);
          this.telemetry.track('level_start', {
            levelId: levelId,
            mode: 'casual',
            staminaLeft: this.stamina
          });
          this.persist();
          return {
            ok: true
          };
        }

        /** 重开视为一次新尝试：扣 1 体力、清空本关撤销栈与额度（§6.1.1）。 */;
        _proto.restartLevel = function restartLevel() {
          if (!this.currentLevelId) return {
            ok: false,
            reason: 'NO_LEVEL'
          };
          return this.startLevel(this.currentLevelId);
        };
        _proto.nextLevel = function nextLevel() {
          if (!this.currentLevelId) return {
            ok: false,
            reason: 'NO_LEVEL'
          };
          var next = this.nextLevelIdOf(this.currentLevelId);
          if (!next) {
            this.screen = 'LevelSelect';
            return {
              ok: false,
              reason: 'NO_LEVEL'
            };
          }
          return this.startLevel(next);
        };
        _proto.place = function place(uid, rotation, anchor) {
          if (!this.session) return {
            ok: false,
            error: 'INVALID_UID'
          };
          var result = this.session.place(uid, rotation, [anchor[0], anchor[1]]);
          if (result.ok) {
            var _this$guideStep;
            this.telemetry.track('animal_place', {
              levelId: this.session.level.id,
              uid: uid,
              rotation: rotation,
              anchorX: anchor[0],
              anchorY: anchor[1]
            });
            if (((_this$guideStep = this.guideStep) == null ? void 0 : _this$guideStep.id) === 'L001-drag') this.completeGuideStep(this.guideStep.id);
            this.updateStatus();
          }
          return result;
        };
        _proto.lift = function lift(uid) {
          if (!this.session) return false;
          return this.session.lift(uid);
        };
        _proto.rotate = function rotate(uid) {
          var _this$guideStep2;
          if (!this.session) return {
            ok: false,
            rotation: 0
          };
          var result = this.session.rotate(uid);
          if (result.ok && ((_this$guideStep2 = this.guideStep) == null ? void 0 : _this$guideStep2.id) === 'L005-rotate') this.completeGuideStep(this.guideStep.id);
          return result;
        }

        /** R-5.7 撤销：额度用尽时告诉 UI 走 AD04。 */;
        _proto.undo = function undo() {
          if (!this.session) return {
            ok: false,
            needAd: false
          };
          if (this.session.undoLeft <= 0) return {
            ok: false,
            needAd: true
          };
          var ok = this.session.undo();
          return {
            ok: ok,
            needAd: false
          };
        }

        /** R-5.8 提示：免费次数用尽时告诉 UI 走 AD03。 */;
        _proto.hint = function hint() {
          if (!this.session) return {
            ok: false,
            needAd: false
          };
          var result = this.session.useHint();
          if (result.ok) {
            var _result$target$kind, _result$target;
            this.telemetry.track('hint_use', {
              levelId: this.session.level.id,
              source: 'free',
              kind: (_result$target$kind = (_result$target = result.target) == null ? void 0 : _result$target.kind) != null ? _result$target$kind : 'place'
            });
            return {
              ok: true,
              target: result.target,
              ghosts: result.ghosts,
              needAd: false
            };
          }
          if (result.error === 'NO_QUOTA') return {
            ok: false,
            needAd: true
          };
          return {
            ok: false,
            needAd: false,
            error: 'NO_HINT'
          };
        }

        /** 看一次广告后再用提示（AD03）。 */;
        _proto.hintWithAd = /*#__PURE__*/
        function () {
          var _hintWithAd = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2() {
            var outcome;
            return _regeneratorRuntime().wrap(function _callee2$(_context2) {
              while (1) switch (_context2.prev = _context2.next) {
                case 0:
                  _context2.next = 2;
                  return this.playAd('AD03');
                case 2:
                  outcome = _context2.sent;
                  if (outcome.rewarded) {
                    _context2.next = 5;
                    break;
                  }
                  return _context2.abrupt("return", {
                    ok: false,
                    needAd: false
                  });
                case 5:
                  return _context2.abrupt("return", this.hint());
                case 6:
                case "end":
                  return _context2.stop();
              }
            }, _callee2, this);
          }));
          function hintWithAd() {
            return _hintWithAd.apply(this, arguments);
          }
          return hintWithAd;
        }();
        _proto.pauseGame = function pauseGame() {
          var _this$session3;
          if (this.screen !== 'Playing') return;
          (_this$session3 = this.session) == null || _this$session3.pause();
          this.screen = 'Paused';
          this.persist();
        };
        _proto.resumeGame = function resumeGame() {
          var _this$session4;
          if (this.screen !== 'Paused') return;
          (_this$session4 = this.session) == null || _this$session4.resume();
          this.screen = 'Playing';
        };
        _proto.quitToLevelSelect = function quitToLevelSelect() {
          this.session = null;
          this.screen = 'LevelSelect';
          this.persist();
        };
        _proto.goHome = function goHome() {
          this.refreshSave();
          this.session = null;
          this.screen = 'Home';
          this.persist();
        };
        _proto.goLevelSelect = function goLevelSelect() {
          this.screen = 'LevelSelect';
        };
        _proto.openGallery = function openGallery() {
          this.screen = 'Gallery';
          this.telemetry.track('gallery_view', {
            collected: this.save.unlocked.gallery.length,
            total: ANIMAL_BY_ID.size
          });
        };
        _proto.openSkins = function openSkins() {
          this.screen = 'SkinShop';
        };
        _proto.openSettings = function openSettings() {
          this.screen = 'Settings';
        }

        /** 开发用关卡编辑器（设置页进入，不参与存档与解锁）。 */;
        _proto.openLevelEditor = function openLevelEditor() {
          this.screen = 'LevelEditor';
        };
        _proto.closeLevelEditor = function closeLevelEditor() {
          this.screen = 'Settings';
        };
        _proto.closeOverlay = function closeOverlay() {
          this.screen = 'Home';
          this.persist();
        }

        /** 当前皮肤（表现层用）。 */;
        _proto.currentSkin = function currentSkin() {
          var _SKIN_BY_ID$get;
          return (_SKIN_BY_ID$get = SKIN_BY_ID.get(this.save.equipped.skinId)) != null ? _SKIN_BY_ID$get : SKIN_BY_ID.get('SK1');
        }

        /** 图鉴收录：动物首次被放置即收录（§6.3）。 */;
        _proto.collectAnimal = function collectAnimal(animalId) {
          if (this.save.unlocked.gallery.includes(animalId)) return false;
          if (!ANIMAL_BY_ID.has(animalId)) return false;
          this.save.unlocked.gallery.push(animalId);
          this.persist();
          return true;
        };
        _proto.equipSkin = function equipSkin(skinId) {
          if (!this.save.unlocked.skins.includes(skinId)) return false;
          this.save.equipped.skinId = skinId;
          this.persist();
          return true;
        };
        _proto.selectSkinForUnlock = function selectSkinForUnlock(skinId) {
          this.pendingSkinId = skinId;
        };
        _proto.canUnlockSkin = function canUnlockSkin(skin) {
          var state = skinUnlockState(this.save, skin, this.totalStars);
          var canWatchAd = !state.alreadyUnlocked && state.conditionsMet && state.needsAd;
          return {
            canWatchAd: canWatchAd,
            state: state
          };
        }

        /** 广告可展示性（UI 用于决定按钮显示/置灰）。 */;
        _proto.canShowAd = function canShowAd(slotId) {
          return this.ads.canShow(slotId, this.adContext());
        }

        /**
         * 体力广告（AD01）入口状态：可展示性 + 距下一点体力自然恢复的毫秒数。
         * 额度用尽/广告不可用时，UI 靠 `regenRemainMs` 给出"还要等多久"，避免"没有广告"的死路。
         */;
        _proto.staminaAdOffer = function staminaAdOffer() {
          return {
            decision: this.canShowAd('AD01'),
            regenRemainMs: staminaRecoverRemainMs(this.clock.now(), this.save.stamina)
          };
        }

        /** 广告位奖励数量（文案不硬编码 +3，跟 `cfg/ads.json` 走）。 */;
        _proto.adRewardAmount = function adRewardAmount(slotId) {
          var _findSlot$reward$amou, _findSlot;
          return (_findSlot$reward$amou = (_findSlot = findSlot(this.adsConfig, slotId)) == null ? void 0 : _findSlot.reward.amount) != null ? _findSlot$reward$amou : 0;
        };
        _proto.playAd = function playAd(slotId) {
          return this.ads.play(slotId, this.adContext());
        }

        /** 结算双倍（AD02）。 */;
        _proto.doubleReward = /*#__PURE__*/
        function () {
          var _doubleReward = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
            var outcome;
            return _regeneratorRuntime().wrap(function _callee3$(_context3) {
              while (1) switch (_context3.prev = _context3.next) {
                case 0:
                  if (!(!this.result || this.result.doubled || this.result.leaves <= 0)) {
                    _context3.next = 2;
                    break;
                  }
                  return _context3.abrupt("return", false);
                case 2:
                  _context3.next = 4;
                  return this.playAd('AD02');
                case 4:
                  outcome = _context3.sent;
                  this.persist();
                  return _context3.abrupt("return", outcome.rewarded);
                case 7:
                case "end":
                  return _context3.stop();
              }
            }, _callee3, this);
          }));
          function doubleReward() {
            return _doubleReward.apply(this, arguments);
          }
          return doubleReward;
        }() /** 当前引导文案 key。 */;
        _proto.guideTextKey = function guideTextKey() {
          var _this$guideStep$textK, _this$guideStep3;
          return (_this$guideStep$textK = (_this$guideStep3 = this.guideStep) == null ? void 0 : _this$guideStep3.textKey) != null ? _this$guideStep$textK : null;
        };
        _proto.completeGuideStep = function completeGuideStep(stepId) {
          if (completeGuide(this.save, stepId)) {
            this.guideStep = this.currentLevelId ? pendingGuideFor(this.save, this.currentLevelId) : null;
            this.persist();
          }
        }

        /** 切后台（E-6）：暂停计时、落盘、flush 埋点。 */;
        _proto.onHide = function onHide() {
          var _this$session5;
          (_this$session5 = this.session) == null || _this$session5.pause();
          if (this.screen === 'Playing') this.screen = 'Paused';
          this.persist();
          this.telemetry.flush();
        }

        /** 回前台：刷新体力，不自动继续（E-6）。 */;
        _proto.onShow = function onShow() {
          this.refreshSave();
          this.persist();
        };
        _proto.persist = function persist() {
          if (this.saveReadOnly) {
            this.lastSaveResult = {
              ok: false,
              degrade: 'failed'
            };
            return this.lastSaveResult;
          }
          var serialized = JSON.stringify(this.save);
          if (serialized === this.lastPersisted) return this.lastSaveResult;
          var result = writeSave(this.platform.storage, this.save);
          this.lastPersisted = result.degrade === 'none' && !result.snapshotPending ? serialized : null;
          this.lastSaveResult = result;
          if (!result.ok || result.degrade === 'minimal') {
            this.telemetry.track('save_fail', {
              stage: result.degrade,
              errorCode: 'WRITE_FAILED'
            });
          }
          return result;
        };
        _proto.resetProgress = function resetProgress() {
          resetSave(this.platform.storage);
          this.saveReadOnly = false;
          this.lastPersisted = null;
          this.save = defaultSave(this.clock.now());
          this.session = null;
          this.result = null;
          this.currentLevelId = null;
          this.screen = 'Home';
        }

        /** UI 在结算动画结束后调用。 */;
        _proto.revealResult = function revealResult() {
          if (this.result) this.screen = 'Result';
        }

        /** 通关结算（幂等锁，§5.2）。 */;
        _proto.updateStatus = function updateStatus() {
          if (!this.session || this.settled) return;
          var status = this.session.status;
          if (status === 'playing') return;
          this.settled = true;
          var level = this.session.level;
          var mode = this.session.mode;
          var elapsedMs = this.session.elapsedMs;
          if (status === 'won') {
            var stars = starsFor(mode, elapsedMs, this.session.hintsUsed, level);
            var outcome = applyClear({
              save: this.save,
              level: level,
              stars: stars,
              mode: mode,
              config: this.economy,
              elapsedMs: elapsedMs
            });
            this.save.stats.playMs += elapsedMs;
            this.result = {
              levelId: level.id,
              outcome: 'won',
              stars: stars,
              leaves: outcome.leaves,
              firstClear: outcome.firstClear,
              elapsedMs: elapsedMs,
              doubled: false,
              canDoubleAd: outcome.leaves > 0 && this.canShowAd('AD02').ok
            };
            this.telemetry.track('level_end', {
              levelId: level.id,
              mode: mode,
              result: 'won',
              elapsedMs: elapsedMs,
              hintsUsed: this.session.hintsUsed,
              undosUsed: this.session.undosUsed,
              stars: stars,
              leaves: outcome.leaves
            });
          } else {
            this.result = {
              levelId: level.id,
              outcome: 'lost',
              stars: 0,
              leaves: 0,
              firstClear: false,
              elapsedMs: elapsedMs,
              doubled: false,
              canDoubleAd: false
            };
            this.telemetry.track('level_end', {
              levelId: level.id,
              mode: mode,
              result: 'lost',
              elapsedMs: elapsedMs,
              hintsUsed: this.session.hintsUsed,
              undosUsed: this.session.undosUsed,
              stars: 0,
              leaves: 0
            });
          }
          this.screen = 'Result';
          this.persist();
        };
        _proto.adContext = function adContext() {
          var _this$session$mode,
            _this$session6,
            _this$pendingSkinId,
            _this3 = this;
          var mode = (_this$session$mode = (_this$session6 = this.session) == null ? void 0 : _this$session6.mode) != null ? _this$session$mode : 'casual';
          var remainingMs = this.session ? Math.max(0, this.session.level.timeLimit * 1000 - this.session.elapsedMs) : 0;
          var targetSkinId = (_this$pendingSkinId = this.pendingSkinId) != null ? _this$pendingSkinId : this.save.equipped.skinId;
          return {
            stamina: this.save.stamina.current,
            mode: mode,
            remainingMs: remainingMs,
            unlockedSkins: new Set(this.save.unlocked.skins),
            targetSkinId: targetSkinId,
            isReady: function isReady(slotId) {
              return _this3.platform.ads.isReady(slotId);
            }
          };
        };
        _createClass(GameState, [{
          key: "isBooted",
          get: function get() {
            return this.booted;
          }
        }, {
          key: "stamina",
          get: function get() {
            return this.save.stamina.current;
          }
        }, {
          key: "leaves",
          get: function get() {
            return this.save.wallet.leaves;
          }
        }, {
          key: "totalStars",
          get: function get() {
            return sumStars(this.save);
          }
        }, {
          key: "levelIds",
          get: function get() {
            return LEVEL_IDS;
          }
        }]);
        return GameState;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/guide.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        completeGuide: completeGuide,
        pendingGuideFor: pendingGuideFor
      });
      cclegacy._RF.push({}, "c0262gVOktDfJpQ6PoZudYQ", "guide", undefined);
      /**
       * 新手引导（§5.4）：步骤完成即写入 save.guide.done；引导提示不计 hintsUsed。
       */
      var GUIDE_STEPS = exports('GUIDE_STEPS', [{
        id: 'L001-drag',
        levelId: 'L001',
        textKey: 'guide.L001.drag',
        mandatory: true
      }, {
        id: 'L002-bubble',
        levelId: 'L002',
        textKey: 'guide.L002.bubble',
        mandatory: false
      }, {
        id: 'L005-rotate',
        levelId: 'L005',
        textKey: 'guide.L005.rotate',
        mandatory: true
      }, {
        id: 'L008-lift',
        levelId: 'L008',
        textKey: 'guide.L008.lift',
        mandatory: false
      }]);
      function pendingGuideFor(save, levelId) {
        for (var _iterator = _createForOfIteratorHelperLoose(GUIDE_STEPS), _step; !(_step = _iterator()).done;) {
          var step = _step.value;
          if (step.levelId === levelId && !save.guide.done.includes(step.id)) return step;
        }
        return null;
      }
      function completeGuide(save, stepId) {
        if (save.guide.done.includes(stepId)) return false;
        save.guide.done.push(stepId);
        return true;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/hint.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './board.ts', './shape.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, canPlace, shapeCells;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      canPlace = module.canPlace;
    }, function (module) {
      shapeCells = module.shapeCells;
    }],
    execute: function () {
      exports({
        hintFor: hintFor,
        hintPlanFor: hintPlanFor,
        isPrefixOf: isPrefixOf
      });
      cclegacy._RF.push({}, "5ea46DhVH5GPKcfRcYm4ccb", "hint", undefined);
      function isPrefixOf(placements, solution) {
        var _loop = function _loop() {
            var p = _step.value;
            var s = solution.find(function (x) {
              return x.uid === p.uid;
            });
            if (!s) return {
              v: false
            };
            if (s.rotation !== p.rotation) return {
              v: false
            };
            if (s.anchor[0] !== p.anchor[0] || s.anchor[1] !== p.anchor[1]) return {
              v: false
            };
          },
          _ret;
        for (var _iterator = _createForOfIteratorHelperLoose(placements.values()), _step; !(_step = _iterator()).done;) {
          _ret = _loop();
          if (_ret) return _ret.v;
        }
        return true;
      }
      function solutionConflicts(placements, solution) {
        var conflicts = [];
        var _loop2 = function _loop2() {
          var _step2$value = _step2.value,
            uid = _step2$value[0],
            p = _step2$value[1];
          var s = solution.find(function (x) {
            return x.uid === uid;
          });
          var matches = !!s && s.rotation === p.rotation && s.anchor[0] === p.anchor[0] && s.anchor[1] === p.anchor[1];
          if (!matches) conflicts.push(uid);
        };
        for (var _iterator2 = _createForOfIteratorHelperLoose(placements), _step2; !(_step2 = _iterator2()).done;) {
          _loop2();
        }
        return conflicts;
      }
      function isCorrectlyPlaced(current, target) {
        return !!current && current.rotation === target.rotation && current.anchor[0] === target.anchor[0] && current.anchor[1] === target.anchor[1];
      }

      /**
       * 提示计划：target 保持「下一步」语义（用于兼容旧 UI/测试），
       * ghosts 给出整套答案里所有尚未正确放置的落点，供 UI 一次性展示完整答案。
       */
      function hintPlanFor(_ref) {
        var state = _ref.state,
          level = _ref.level,
          placements = _ref.placements,
          shapes = _ref.shapes;
        var chosen = null;
        var target = null;

        // 路线 1：沿某个解的前缀推进
        for (var _iterator3 = _createForOfIteratorHelperLoose(level.solutions), _step3; !(_step3 = _iterator3()).done;) {
          var _solution = _step3.value;
          if (!isPrefixOf(placements, _solution)) continue;
          var next = _solution.find(function (p) {
            return !placements.has(p.uid);
          });
          if (!next) continue;
          var shape = shapes.get(next.uid);
          if (!shape) continue;
          if (canPlace(state, shape, next.rotation, next.anchor) !== null) continue;
          chosen = _solution;
          target = {
            kind: 'place',
            uid: next.uid,
            rotation: next.rotation,
            anchor: next.anchor,
            cells: shapeCells(shape, next.rotation)
          };
          break;
        }

        // 路线 2：偏离所有解，提示回退冲突实例（优先最近放置的）
        if (!chosen) {
          var best = null;
          for (var _iterator4 = _createForOfIteratorHelperLoose(level.solutions), _step4; !(_step4 = _iterator4()).done;) {
            var solution = _step4.value;
            var conflicts = solutionConflicts(placements, solution);
            if (!best || conflicts.length < best.conflicts.length) {
              best = {
                solution: solution,
                conflicts: conflicts
              };
            }
          }
          if (best && best.conflicts.length > 0) {
            var order = Array.from(placements.keys());
            var conflictSet = new Set(best.conflicts);
            for (var i = order.length - 1; i >= 0; i--) {
              var uid = order[i];
              if (conflictSet.has(uid)) {
                target = {
                  kind: 'lift',
                  uid: uid,
                  reason: 'solution_conflict'
                };
                break;
              }
            }
            chosen = best.solution;
          }
        }
        if (!chosen) return {
          target: null,
          ghosts: []
        };
        var ghosts = chosen.filter(function (p) {
          return !isCorrectlyPlaced(placements.get(p.uid), p);
        });
        return {
          target: target,
          ghosts: ghosts
        };
      }
      function hintFor(args) {
        return hintPlanFor(args).target;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HomeScreen.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts', './style.ts', './animalArt.ts', './theme.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, Node, UITransform, resultRect, centerButton, drawPaw, fillRound, bottomLeft, animalArtFrame, mix;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      UITransform = module.UITransform;
    }, function (module) {
      resultRect = module.resultRect;
      centerButton = module.centerButton;
    }, function (module) {
      drawPaw = module.drawPaw;
      fillRound = module.fillRound;
      bottomLeft = module.bottomLeft;
    }, function (module) {
      animalArtFrame = module.animalArtFrame;
    }, function (module) {
      mix = module.mix;
    }],
    execute: function () {
      exports({
        patchStaminaAdHint: patchStaminaAdHint,
        renderHome: renderHome
      });
      cclegacy._RF.push({}, "08987MhW69KyaeD01uN50CK", "HomeScreen", undefined);
      function renderHome(ui, data) {
        var _data$currentLevelId;
        var t = function t(key, params) {
          return data.textOf(key, params);
        };
        var panel = homePanel(data);
        var p = data.palette;
        ui.panel(panel, data);
        ui.labels.place(0, centerButton(panel, 600, 112, 52 - panel.y), t('app.title'), {
          fontSize: 82,
          bold: true,
          color: p.text,
          align: 'center',
          outline: {
            color: '#fff8de',
            width: 9
          },
          shadow: true,
          visibleHeight: ui.visibleHeight
        });
        for (var _i = 0, _arr = [-1, 1]; _i < _arr.length; _i++) {
          var side = _arr[_i];
          drawPaw(ui.graphics, panel.x + panel.width / 2 + side * 260, 108, ui.visibleHeight, 52, p.accent);
        }
        var friends = animalArtFrame('friends');
        if (friends) ui.picture('friends', centerButton(panel, 700, 350, -284), friends);

        // 三条数值胶囊：体力 / 叶片 / 星级
        var stats = [{
          name: t('hud.stamina'),
          value: String(data.stamina)
        }, {
          name: t('hud.leaves'),
          value: String(data.leaves)
        }, {
          name: t('result.stars'),
          value: String(data.totalStars)
        }];
        var pillW = 168;
        var gap = 12;
        var pillsW = stats.length * pillW + (stats.length - 1) * gap;
        var statsY = panel.y + 92;
        stats.forEach(function (stat, i) {
          var _i2;
          var rect = {
            x: panel.x + (panel.width - pillsW) / 2 + i * (pillW + gap),
            y: statsY,
            width: pillW,
            height: 112
          };
          var tint = (_i2 = [p.accent, p.cell, '#ffc94c'][i]) != null ? _i2 : p.cell;
          fillRound(ui.graphics, rect, ui.visibleHeight, mix(p.board, tint, 0.29), 255, 32);
          ui.labels.place(1 + i * 2, {
            x: rect.x,
            y: rect.y + 10,
            width: rect.width,
            height: 58
          }, stat.value, {
            fontSize: 40,
            bold: true,
            align: 'center',
            color: data.palette.text,
            visibleHeight: ui.visibleHeight
          });
          ui.labels.place(2 + i * 2, {
            x: rect.x,
            y: rect.y + 66,
            width: rect.width,
            height: 34
          }, stat.name, {
            fontSize: 20,
            color: data.palette.muted,
            visibleHeight: ui.visibleHeight
          });
        });
        var nextLevel = (_data$currentLevelId = data.currentLevelId) != null ? _data$currentLevelId : firstUnlocked(data);
        var buttonW = 522;
        ui.button(centerButton(panel, buttonW, 112, 232), t('home.start'), function () {
          if (nextLevel) ui.callbacks.onStartLevel(nextLevel);else ui.callbacks.onOpenLevels();
        }, data, 'primary', 42);
        var links = [{
          title: 'home.levels',
          id: 'A04',
          open: ui.callbacks.onOpenLevels
        }, {
          title: 'home.gallery',
          id: 'A07',
          open: ui.callbacks.onOpenGallery
        }, {
          title: 'home.skins',
          id: 'A01',
          open: ui.callbacks.onOpenSkins
        }];
        links.forEach(function (_ref, i) {
          var title = _ref.title,
            id = _ref.id,
            open = _ref.open;
          var x = panel.x + 30 + 184 * i;
          ui.drawAnimalArt({
            x: x,
            y: panel.y + 370,
            width: 172,
            height: 116
          }, id);
          hitArea(ui, {
            x: x,
            y: panel.y + 370,
            width: 172,
            height: 110
          }, open);
          ui.button({
            x: x,
            y: panel.y + 480,
            width: 172,
            height: 84
          }, t(title), open, data, 'secondary', 30);
        });
        if (data.staminaAd.visible) renderStaminaAd(ui, panel, data);
        ui.button(centerButton(panel, 264, 66, panel.height - 96), t('settings.title'), ui.callbacks.onOpenSettings, data, 'ghost', 24);
      }

      /**
       * 体力广告行：可展示 → 正常按钮；额度用尽/不可用 → 置灰卡片 + 恢复倒计时。
       * 关键点：**不隐藏入口**。隐藏后玩家只看到"体力不足，看广告可 +3"却没有广告可看。
       */
      function renderStaminaAd(ui, panel, data) {
        var rect = staminaAdRect(panel);
        if (data.staminaAd.enabled) {
          ui.button(rect, data.staminaAd.label, ui.callbacks.onWatchStaminaAd, data, 'secondary', 26);
          return;
        }
        // 置灰入口：点击仍然给出准确原因（由 GameEntry 弹 toast），不做假死按钮
        ui.well(rect, data, 18);
        hitArea(ui, rect, ui.callbacks.onWatchStaminaAd);
        ui.labels.place(7, {
          x: rect.x,
          y: rect.y + 8,
          width: rect.width,
          height: 36
        }, data.staminaAd.label, {
          fontSize: 24,
          color: data.palette.muted,
          visibleHeight: ui.visibleHeight
        });
        if (data.staminaAd.hint) {
          ui.labels.place(8, {
            x: rect.x,
            y: rect.y + 42,
            width: rect.width,
            height: 30
          }, data.staminaAd.hint, {
            fontSize: 20,
            color: data.palette.muted,
            visibleHeight: ui.visibleHeight
          });
        }
      }
      function homePanel(data) {
        return _extends({}, resultRect(data.layout), {
          y: 444,
          height: data.staminaAd.visible ? 788 : 688
        });
      }
      function staminaAdRect(panel) {
        return centerButton(panel, 460, 80, 592);
      }

      /** 透明点击区：置灰入口也要能点出原因提示。 */
      function hitArea(ui, rect, onClick) {
        var node = new Node('hit-area');
        var transform = node.addComponent(UITransform);
        transform.setAnchorPoint(0, 0);
        transform.setContentSize(rect.width, rect.height);
        var pos = bottomLeft(rect.x, rect.y, rect.height, ui.visibleHeight);
        node.setPosition(pos.x, pos.y);
        node.on(Node.EventType.TOUCH_END, onClick, node);
        ui.content.addChild(node);
      }

      /** 只刷新"体力 x:xx 后恢复"这一行；按钮节点保持不动，避免每秒重建时吞掉点击。 */
      function patchStaminaAdHint(ui, data) {
        if (data.screen !== 'Home' || !data.staminaAd.visible || data.staminaAd.enabled) return;
        var rect = staminaAdRect(homePanel(data));
        ui.labels.place(8, {
          x: rect.x,
          y: rect.y + 42,
          width: rect.width,
          height: 30
        }, data.staminaAd.hint, {
          fontSize: 20,
          color: data.palette.muted,
          visibleHeight: ui.visibleHeight
        });
      }
      function firstUnlocked(data) {
        var _data$levelIds$;
        for (var _iterator = _createForOfIteratorHelperLoose(data.levelIds), _step; !(_step = _iterator()).done;) {
          var levelId = _step.value;
          if (data.isUnlocked(levelId) && data.starsOf(levelId) === 0) return levelId;
        }
        return (_data$levelIds$ = data.levelIds[0]) != null ? _data$levelIds$ : null;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HudView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts', './nodes.ts', './style.ts', './theme.ts'], function (exports) {
  var _extends, cclegacy, hudRect, newLayer, addGraphics, LabelPool, fillRound, strokeRound, fillGradient, bottomLeft, colorOf, mix, withAlpha;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      hudRect = module.hudRect;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      strokeRound = module.strokeRound;
      fillGradient = module.fillGradient;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
    }, function (module) {
      mix = module.mix;
      withAlpha = module.withAlpha;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ae328dd1utMeJir04DWiSLp", "HudView", undefined);
      var HudView = exports('HudView', /*#__PURE__*/function () {
        function HudView(parent, visibleWidth, visibleHeight) {
          this.root = void 0;
          this.graphics = void 0;
          this.labels = void 0;
          this.visibleHeight = void 0;
          this.buttons = null;
          this.signature = '';
          this.visibleHeight = visibleHeight;
          this.root = newLayer('HudLayer', parent, visibleWidth, visibleHeight);
          this.graphics = addGraphics(this.root);
          this.labels = new LabelPool(this.root, visibleHeight);
        }
        var _proto = HudView.prototype;
        _proto.hitTest = function hitTest(point) {
          if (!this.buttons) return null;
          for (var _i = 0, _arr = ['undo', 'hint', 'pause']; _i < _arr.length; _i++) {
            var _key = _arr[_i];
            var rect = this.buttons[_key];
            if (point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height) {
              return _key;
            }
          }
          return null;
        };
        _proto.render = function render(input) {
          var signature = [input.levelId, input.stamina, input.leaves, input.undoLeft, input.hintsLeft, input.palette.panelTop, input.palette.panelBottom, input.palette.primary, input.palette.secondary, input.palette.text, input.layout.visibleWidth, input.layout.visibleHeight, input.safeTop].join('|');
          if (signature === this.signature) return;
          this.signature = signature;
          var p = input.palette;
          var g = this.graphics;
          g.clear();
          var area = hudRect(input.layout, input.safeTop);
          fillRound(g, _extends({}, area, {
            y: area.y + 6
          }), this.visibleHeight, p.hole, 90, 38);
          fillRound(g, area, this.visibleHeight, p.board, 250, 38);
          strokeRound(g, area, this.visibleHeight, '#fffef5', 230, 38, 4, 2);
          var buttonWidth = 108;
          var buttonHeight = 84;
          var gap = 12;
          var y = area.y + (area.height - buttonHeight) / 2;
          var pause = {
            x: area.x + area.width - buttonWidth - 14,
            y: y,
            width: buttonWidth,
            height: buttonHeight
          };
          var hint = {
            x: pause.x - buttonWidth - gap,
            y: y,
            width: buttonWidth,
            height: buttonHeight
          };
          var undo = {
            x: hint.x - buttonWidth - gap,
            y: y,
            width: buttonWidth,
            height: buttonHeight
          };
          this.buttons = {
            undo: undo,
            hint: hint,
            pause: pause
          };
          this.drawButton(undo, p, false);
          this.drawButton(hint, p, input.hintsLeft <= 0);
          this.drawButton(pause, p, false);

          // 关卡标题
          this.labels.place(0, {
            x: area.x + 24,
            y: area.y + 14,
            width: undo.x - area.x - 40,
            height: 48
          }, input.textOf('hud.level', {
            level: input.levelId.replace('L', '')
          }), {
            fontSize: 35,
            bold: true,
            color: p.text,
            align: 'left',
            visibleHeight: this.visibleHeight
          });
          // 体力 / 叶片 胶囊
          var pillW = 146;
          var pillH = 42;
          var pillY = area.y + area.height - pillH - 16;
          var pill1 = {
            x: area.x + 22,
            y: pillY,
            width: pillW,
            height: pillH
          };
          var pill2 = {
            x: pill1.x + pillW + 8,
            y: pillY,
            width: pillW,
            height: pillH
          };
          fillRound(g, pill1, this.visibleHeight, mix(p.board, p.accent, 0.33), 255, 21);
          fillRound(g, pill2, this.visibleHeight, mix(p.board, p.cell, 0.45), 255, 21);
          this.labels.place(1, pill1, input.textOf('hud.stamina') + " " + input.stamina, {
            fontSize: 23,
            color: p.text,
            visibleHeight: this.visibleHeight
          });
          this.labels.place(2, pill2, input.textOf('hud.leaves') + " " + input.leaves, {
            fontSize: 23,
            color: p.text,
            visibleHeight: this.visibleHeight
          });
          this.labels.place(3, {
            x: undo.x,
            y: undo.y + 8,
            width: undo.width,
            height: undo.height - 16
          }, input.textOf('hud.undo') + " " + input.undoLeft, {
            fontSize: 23,
            bold: true,
            align: 'center',
            color: p.secondaryText,
            visibleHeight: this.visibleHeight
          });
          this.labels.place(4, {
            x: hint.x,
            y: hint.y + 8,
            width: hint.width,
            height: hint.height - 16
          }, input.textOf('hud.hint') + " " + input.hintsLeft, {
            fontSize: 23,
            bold: true,
            align: 'center',
            color: p.secondaryText,
            visibleHeight: this.visibleHeight
          });
          this.labels.place(5, {
            x: pause.x,
            y: pause.y + 8,
            width: pause.width,
            height: pause.height - 16
          }, input.textOf('hud.pause'), {
            fontSize: 23,
            bold: true,
            align: 'center',
            color: p.secondaryText,
            visibleHeight: this.visibleHeight
          });
          this.labels.hideFrom(6);
        }

        /** 厚边按钮：底边深色 + 面渐变 + 顶部高光；禁用态整体降透明。 */;
        _proto.drawButton = function drawButton(rect, p, dimmed) {
          var g = this.graphics;
          var alpha = dimmed ? 120 : 255;
          var lip = 6;
          var radius = 30;
          fillRound(g, rect, this.visibleHeight, p.secondaryLip, alpha, radius);
          fillGradient(g, {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height - lip
          }, this.visibleHeight, radius, mix(p.secondary, '#ffffff', 0.12), p.secondary);
          var pos = bottomLeft(rect.x, rect.y, rect.height, this.visibleHeight);
          g.strokeColor = colorOf(withAlpha('#ffffff', dimmed ? 0.12 : 0.28));
          g.lineWidth = 1.5;
          g.moveTo(pos.x + radius * 0.9, pos.y + rect.height - lip - 1.5);
          g.lineTo(pos.x + rect.width - radius * 0.9, pos.y + rect.height - lip - 1.5);
          g.stroke();
        };
        return HudView;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/index.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './mock.ts', './wechat.ts'], function (exports) {
  var _extends, cclegacy, createMockPlatform, createWechatPlatform;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      createMockPlatform = module.createMockPlatform;
    }, function (module) {
      createWechatPlatform = module.createWechatPlatform;
    }],
    execute: function () {
      exports({
        configuredSlotsOf: configuredSlotsOf,
        createPlatform: createPlatform,
        wechatEnv: wechatEnv
      });
      cclegacy._RF.push({}, "8b64fmQstFEjrtQEK2lWIAD", "index", undefined);
      function createPlatform(options) {
        if (options.name === 'wechat') {
          return createWechatPlatform(options.env);
        }
        return createMockPlatform(options.clock ? {
          clock: options.clock
        } : {});
      }

      /** 该环境下真正配置了 adUnitId 的槽位（缺省则入口隐藏，§11.5）。 */
      function configuredSlotsOf(env) {
        var slots = ['AD01', 'AD02', 'AD03', 'AD04', 'AD05', 'AD06', 'AD07'];
        var out = new Set();
        for (var _i = 0, _slots = slots; _i < _slots.length; _i++) {
          var slot = _slots[_i];
          if (env.adUnitIds[slot]) out.add(slot);
        }
        return out;
      }
      var common = {
        version: '0.1.0',
        resVersion: '10001',
        remoteBaseUrl: '',
        telemetryEnabled: true
      };
      var DEV_ENV = exports('DEV_ENV', _extends({}, common, {
        env: 'dev',
        adUnitIds: {
          AD01: 'mock-ad-unit-01',
          AD02: 'mock-ad-unit-02',
          AD03: 'mock-ad-unit-03',
          AD04: 'mock-ad-unit-04',
          AD05: 'mock-ad-unit-05'
        },
        logLevel: 'debug'
      }));

      /** 缺失、损坏或误填模拟 ID 时只关闭对应入口，微信存储仍照常工作。 */
      function wechatEnv(config) {
        var adUnitIds = {};
        if (config && typeof config === 'object' && 'adUnitIds' in config) {
          var ids = config.adUnitIds;
          if (ids && typeof ids === 'object') {
            for (var _i2 = 0, _Object$entries = Object.entries(ids); _i2 < _Object$entries.length; _i2++) {
              var _Object$entries$_i = _Object$entries[_i2],
                slot = _Object$entries$_i[0],
                id = _Object$entries$_i[1];
              if (/^AD0[1-7]$/.test(slot) && typeof id === 'string' && /^adunit-[a-z0-9]+$/i.test(id.trim())) {
                adUnitIds[slot] = id.trim();
              }
            }
          }
        }
        return _extends({}, common, {
          env: 'prod',
          logLevel: 'warn',
          adUnitIds: adUnitIds
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/inputController.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './boardMath.ts'], function (exports) {
  var _createClass, cclegacy, DRAG_THRESHOLD_PX, LONG_PRESS_MS, TAP_MAX_MS, topLeftGrid, snapAnchor, cellToPixel;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      DRAG_THRESHOLD_PX = module.DRAG_THRESHOLD_PX;
      LONG_PRESS_MS = module.LONG_PRESS_MS;
      TAP_MAX_MS = module.TAP_MAX_MS;
    }, function (module) {
      topLeftGrid = module.topLeftGrid;
      snapAnchor = module.snapAnchor;
      cellToPixel = module.cellToPixel;
    }],
    execute: function () {
      cclegacy._RF.push({}, "32320efn8hE7rqTRlIQqUF6", "inputController", undefined);
      var InputController = exports('InputController', /*#__PURE__*/function () {
        function InputController(hooks) {
          this.hooks = void 0;
          this.phase = 'idle';
          this.uid = null;
          this.source = null;
          this.rotation = 0;
          this.startPoint = {
            x: 0,
            y: 0
          };
          this.point = {
            x: 0,
            y: 0
          };
          this.offset = {
            x: 0,
            y: 0
          };
          this.pressedAt = 0;
          this.anchor = null;
          this.valid = false;
          this.pixel = {
            x: 0,
            y: 0
          };
          this.hooks = hooks;
        }
        var _proto = InputController.prototype;
        /** R-5.1 按下并记录抓取偏移。 */
        _proto.press = function press(point, hit, now) {
          this.phase = 'pressed';
          this.uid = hit.uid;
          this.source = hit.source;
          this.rotation = hit.rotation;
          this.startPoint = point;
          this.point = point;
          this.pressedAt = now;
          this.anchor = null;
          this.valid = false;
          this.pixel = {
            x: hit.rect.x,
            y: hit.rect.y
          };
          this.offset = {
            x: point.x - hit.rect.x,
            y: point.y - hit.rect.y
          };
        }

        /** R-5.2 拖拽：移动超过阈值才进入 DRAG，并实时更新吸附预览。 */;
        _proto.move = function move(point, now) {
          if (this.phase === 'idle') return;
          this.point = point;
          if (this.phase === 'pressed' || this.phase === 'selected') {
            var distance = Math.hypot(point.x - this.startPoint.x, point.y - this.startPoint.y);
            if (distance <= DRAG_THRESHOLD_PX) return;
            this.phase = 'dragging';
          }
          if (this.phase !== 'dragging') return;
          this.updateDrag(point, now);
        }

        /** 长按 300ms 进入选中态（托盘内旋转的前置，R-5.5）。 */;
        _proto.longPress = function longPress(now) {
          if (this.phase !== 'pressed') return false;
          if (now - this.pressedAt < LONG_PRESS_MS) return false;
          this.phase = 'selected';
          return true;
        }

        /** R-5.4 / R-5.6 松手：返回结构化动作，由调用方写入 Session。 */;
        _proto.release = function release(now) {
          var action = this.resolveAction(now);
          this.reset();
          return action;
        };
        _proto.cancel = function cancel() {
          this.reset();
        };
        _proto.updateDrag = function updateDrag(point, now) {
          var layout = this.hooks.boardLayout();
          var topLeft = {
            x: point.x - this.offset.x,
            y: point.y - this.offset.y
          };
          this.pixel = topLeft;
          var grid = topLeftGrid(point, this.offset, layout);
          var snapped = snapAnchor(grid);
          this.anchor = snapped.anchor;
          if (!snapped.anchor || !this.uid) {
            this.valid = false;
            return;
          }
          var anchor = snapped.anchor;
          var preview = cellToPixel(layout, anchor);
          this.pixel = preview;
          this.valid = this.hooks.canPlace(this.uid, this.rotation, anchor);
        };
        _proto.resolveAction = function resolveAction(now) {
          if (!this.uid) return {
            type: 'none'
          };
          var uid = this.uid;
          if (this.phase === 'dragging') {
            if (this.source === 'board' && !this.hooks.isInsideBoard(this.point) && this.hooks.isInsideTray(this.point)) {
              return {
                type: 'lift',
                uid: uid
              };
            }
            if (this.anchor && this.valid) {
              if (this.source === 'board') return {
                type: 'move',
                uid: uid,
                anchor: this.anchor
              };
              return {
                type: 'place',
                uid: uid,
                anchor: this.anchor,
                rotation: this.rotation
              };
            }
            return {
              type: 'cancel'
            };
          }
          // 单击（≤220ms）：网格与托盘都顺时针旋转 90°
          if (now - this.pressedAt <= TAP_MAX_MS) {
            return {
              type: 'rotate',
              uid: uid
            };
          }
          return {
            type: 'none'
          };
        };
        _proto.reset = function reset() {
          this.phase = 'idle';
          this.uid = null;
          this.source = null;
          this.anchor = null;
          this.valid = false;
        };
        _createClass(InputController, [{
          key: "snapshot",
          get: function get() {
            return {
              phase: this.phase,
              uid: this.uid,
              source: this.source,
              rotation: this.rotation,
              point: this.point,
              offset: this.offset,
              anchor: this.anchor,
              valid: this.valid,
              pixel: this.pixel
            };
          }
        }, {
          key: "isDragging",
          get: function get() {
            return this.phase === 'dragging';
          }
        }, {
          key: "activeUid",
          get: function get() {
            return this.uid;
          }
        }]);
        return InputController;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/layout.ts", ['cc', './constants.ts'], function (exports) {
  var cclegacy, DESIGN_WIDTH, TRAY_PAGE_SIZE, DESIGN_HEIGHT, TRAY_ROWS;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      DESIGN_WIDTH = module.DESIGN_WIDTH;
      TRAY_PAGE_SIZE = module.TRAY_PAGE_SIZE;
      DESIGN_HEIGHT = module.DESIGN_HEIGHT;
      TRAY_ROWS = module.TRAY_ROWS;
    }],
    execute: function () {
      exports({
        boardRect: boardRect,
        centerButton: centerButton,
        fullRect: fullRect,
        hudRect: hudRect,
        layoutFor: layoutFor,
        pageCountOf: pageCountOf,
        rectContains: rectContains,
        resultRect: resultRect,
        toBottomLeft: toBottomLeft,
        trayRect: trayRect,
        traySlotRects: traySlotRects
      });
      cclegacy._RF.push({}, "2842bUBBl1NOrEPz15odGVN", "layout", undefined);
      function layoutFor(visibleWidth, visibleHeight) {
        return {
          visibleWidth: visibleWidth,
          visibleHeight: visibleHeight,
          offsetX: Math.max(0, (visibleWidth - DESIGN_WIDTH) / 2)
        };
      }

      /** 设计坐标（左上角原点）→ 节点坐标（左下角原点）。 */
      function toBottomLeft(rect, visibleHeight) {
        if (visibleHeight === void 0) {
          visibleHeight = DESIGN_HEIGHT;
        }
        return {
          x: rect.x,
          y: visibleHeight - rect.y - rect.height
        };
      }
      function hudRect(layout, safeTop) {
        if (safeTop === void 0) {
          safeTop = 0;
        }
        return {
          x: layout.offsetX + 30,
          y: safeTop + 10,
          width: DESIGN_WIDTH - 60,
          height: 130
        };
      }
      function boardRect(layout, safeTop) {
        if (safeTop === void 0) {
          safeTop = 0;
        }
        return {
          x: layout.offsetX + 30,
          y: safeTop + 150,
          width: 690,
          height: 810
        };
      }
      function trayRect(layout) {
        return {
          x: layout.offsetX + 30,
          y: 970,
          width: 690,
          height: 340
        };
      }
      function resultRect(layout) {
        return {
          x: layout.offsetX + (DESIGN_WIDTH - 600) / 2,
          y: 250,
          width: 600,
          height: 720
        };
      }
      function fullRect(layout) {
        return {
          x: 0,
          y: 0,
          width: layout.visibleWidth,
          height: layout.visibleHeight
        };
      }
      function pageCountOf(instanceCount) {
        return Math.max(1, Math.ceil(instanceCount / TRAY_PAGE_SIZE));
      }

      /** 少量动物放大为单排。多排时末行居中，落位后仍保留原槽位。 */
      function traySlotRects(layout, page, instanceCount) {
        var tray = trayRect(layout);
        var current = Math.max(0, Math.min(page, pageCountOf(instanceCount) - 1));
        var count = Math.min(TRAY_PAGE_SIZE, instanceCount - current * TRAY_PAGE_SIZE);
        var rows = count <= 4 ? 1 : TRAY_ROWS;
        var cols = Math.max(1, Math.ceil(count / rows));
        var width = Math.min(240, (tray.width - 20) / cols);
        var height = (tray.height - 72) / rows;
        var rects = [];
        for (var i = 0; i < count; i++) {
          var row = Math.floor(i / cols);
          var inRow = Math.min(cols, count - row * cols);
          rects.push({
            x: tray.x + (tray.width - width * inRow) / 2 + i % cols * width,
            y: tray.y + 48 + row * height,
            width: width,
            height: height
          });
        }
        return rects;
      }
      function rectContains(rect, point) {
        return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
      }

      /** 一个居中的按钮矩形。 */
      function centerButton(container, width, height, offsetY) {
        return {
          x: container.x + (container.width - width) / 2,
          y: container.y + offsetY,
          width: width,
          height: height
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/levelEditor.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './shape.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, MAX_GRID_CELLS, MAX_INSTANCES_PER_ANIMAL, MAX_LEVEL_ANIMALS, shapeCells, shapeBBox;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MAX_GRID_CELLS = module.MAX_GRID_CELLS;
      MAX_INSTANCES_PER_ANIMAL = module.MAX_INSTANCES_PER_ANIMAL;
      MAX_LEVEL_ANIMALS = module.MAX_LEVEL_ANIMALS;
    }, function (module) {
      shapeCells = module.shapeCells;
      shapeBBox = module.shapeBBox;
    }],
    execute: function () {
      exports({
        animalsForShape: animalsForShape,
        availableShapes: availableShapes,
        cellIndex: cellIndex,
        cellsOfPlacement: cellsOfPlacement,
        createEditorState: createEditorState,
        inBounds: inBounds,
        isHole: isHole,
        issuesOf: issuesOf,
        levelIdOf: levelIdOf,
        placeAt: placeAt,
        placementAt: placementAt,
        removeSelected: removeSelected,
        resize: resize,
        restore: restore,
        rotateBrush: rotateBrush,
        rotatePlacement: rotatePlacement,
        rotateSelected: rotateSelected,
        setLevelNo: setLevelNo,
        setShape: setShape,
        setTool: setTool,
        snapshot: snapshot,
        statsOf: statsOf,
        tapCell: tapCell,
        toDraft: toDraft,
        toSketch: toSketch,
        toggleHole: toggleHole
      });
      cclegacy._RF.push({}, "28ac50Fdn1Ig46y+SsmBxBi", "levelEditor", undefined);
      var EDITOR_MIN_SIZE = exports('EDITOR_MIN_SIZE', 3);
      var EDITOR_MAX_SIZE = exports('EDITOR_MAX_SIZE', 20);
      var EDITOR_MIN_LEVEL_NO = exports('EDITOR_MIN_LEVEL_NO', 1);
      var EDITOR_MAX_LEVEL_NO = exports('EDITOR_MAX_LEVEL_NO', 999);
      var OK = {
        ok: true
      };
      var fail = function fail(error) {
        return {
          ok: false,
          error: error
        };
      };
      function levelIdOf(state) {
        return "L" + String(state.levelNo).padStart(3, '0');
      }

      /** 编辑器只展示"已绑定动物"的形状，避免放出无法解释的空形状。 */
      function availableShapes(ctx) {
        var out = [];
        for (var _iterator = _createForOfIteratorHelperLoose(ctx.shapes.values()), _step; !(_step = _iterator()).done;) {
          var shape = _step.value;
          if (animalsForShape(ctx, shape.id).length > 0) out.push(shape);
        }
        return out;
      }
      function animalsForShape(ctx, shapeId) {
        var out = [];
        for (var _iterator2 = _createForOfIteratorHelperLoose(ctx.animals.values()), _step2; !(_step2 = _iterator2()).done;) {
          var animal = _step2.value;
          if (animal.shapeId === shapeId) out.push(animal);
        }
        return out.sort(function (a, b) {
          return a.id.localeCompare(b.id);
        });
      }
      function createEditorState(ctx, rows, cols, levelNo) {
        var _shapes$find, _preferred$id;
        if (rows === void 0) {
          rows = 5;
        }
        if (cols === void 0) {
          cols = 5;
        }
        if (levelNo === void 0) {
          levelNo = 31;
        }
        var shapes = availableShapes(ctx);
        var preferred = (_shapes$find = shapes.find(function (shape) {
          return shape.id === 'S1';
        })) != null ? _shapes$find : shapes[0];
        var height = clampInt(rows, EDITOR_MIN_SIZE, EDITOR_MAX_SIZE);
        var width = clampInt(cols, EDITOR_MIN_SIZE, EDITOR_MAX_SIZE);
        return {
          levelNo: clampInt(levelNo, EDITOR_MIN_LEVEL_NO, EDITOR_MAX_LEVEL_NO),
          rows: height,
          cols: width,
          holes: new Array(height * width).fill(false),
          placements: [],
          tool: 'place',
          shapeId: (_preferred$id = preferred == null ? void 0 : preferred.id) != null ? _preferred$id : '',
          rotation: 0,
          selectedUid: null,
          nextUid: 1
        };
      }
      function clampInt(value, min, max) {
        var rounded = Math.round(Number.isFinite(value) ? value : min);
        return rounded < min ? min : rounded > max ? max : rounded;
      }
      function cellIndex(state, x, y) {
        return y * state.cols + x;
      }
      function inBounds(state, x, y) {
        return x >= 0 && y >= 0 && x < state.cols && y < state.rows;
      }
      function isHole(state, x, y) {
        if (!inBounds(state, x, y)) return true;
        return state.holes[cellIndex(state, x, y)] === true;
      }
      function cellsOfPlacement(ctx, placement) {
        var shape = ctx.shapes.get(placement.shapeId);
        if (!shape) return null;
        var cells = shapeCells(shape, placement.rotation);
        return cells.map(function (_ref) {
          var cx = _ref[0],
            cy = _ref[1];
          return [placement.anchor[0] + cx, placement.anchor[1] + cy];
        });
      }

      /** 点在哪个已放置动物上（没有则 null）。 */
      function placementAt(ctx, state, x, y) {
        for (var _iterator3 = _createForOfIteratorHelperLoose(state.placements), _step3; !(_step3 = _iterator3()).done;) {
          var placement = _step3.value;
          var cells = cellsOfPlacement(ctx, placement);
          if (!cells) continue;
          for (var _iterator4 = _createForOfIteratorHelperLoose(cells), _step4; !(_step4 = _iterator4()).done;) {
            var _step4$value = _step4.value,
              cx = _step4$value[0],
              cy = _step4$value[1];
            if (cx === x && cy === y) return placement;
          }
        }
        return null;
      }
      function canPlaceCells(state, ctx, cells, ignoreUid) {
        var taken = new Set();
        for (var _iterator5 = _createForOfIteratorHelperLoose(state.placements), _step5; !(_step5 = _iterator5()).done;) {
          var placement = _step5.value;
          if (placement.uid === ignoreUid) continue;
          var own = cellsOfPlacement(ctx, placement);
          if (!own) continue;
          for (var _iterator7 = _createForOfIteratorHelperLoose(own), _step7; !(_step7 = _iterator7()).done;) {
            var _step7$value = _step7.value,
              x = _step7$value[0],
              y = _step7$value[1];
            taken.add(y * state.cols + x);
          }
        }
        for (var _iterator6 = _createForOfIteratorHelperLoose(cells), _step6; !(_step6 = _iterator6()).done;) {
          var _step6$value = _step6.value,
            _x = _step6$value[0],
            _y = _step6$value[1];
          if (!inBounds(state, _x, _y)) return fail('放不进网格');
          if (isHole(state, _x, _y)) return fail('这里有洞');
          if (taken.has(_y * state.cols + _x)) return fail('这里已经有动物了');
        }
        return OK;
      }

      /** 以点击格为中心放置当前形状。 */
      function placeAt(ctx, state, x, y) {
        var shape = ctx.shapes.get(state.shapeId);
        if (!shape) return fail('先选一个形状');
        var animal = animalsForShape(ctx, shape.id)[0];
        if (!animal) return fail('这个形状还没绑定动物');
        var bbox = shapeBBox(shapeCells(shape, state.rotation));
        var anchorX = x - Math.floor((bbox.width - 1) / 2);
        var anchorY = y - Math.floor((bbox.height - 1) / 2);
        var cells = shapeCells(shape, state.rotation).map(function (_ref2) {
          var cx = _ref2[0],
            cy = _ref2[1];
          return [anchorX + cx, anchorY + cy];
        });
        var check = canPlaceCells(state, ctx, cells);
        if (!check.ok) return check;
        var placement = {
          uid: "P" + state.nextUid,
          animalId: animal.id,
          shapeId: shape.id,
          rotation: state.rotation,
          anchor: [anchorX, anchorY]
        };
        state.nextUid += 1;
        state.placements.push(placement);
        state.selectedUid = placement.uid;
        return OK;
      }

      /**
       * 点格子的统一入口：
       * - 洞模式：切换洞；
       * - 点空地形：放当前形状；
       * - 点已放置动物：第一次选中，再点一次原地旋转。
       */
      function tapCell(ctx, state, x, y) {
        if (!inBounds(state, x, y)) return fail('点到网格外了');
        if (state.tool === 'hole') return toggleHole(state, ctx, x, y);
        var hit = placementAt(ctx, state, x, y);
        if (!hit) return placeAt(ctx, state, x, y);
        if (state.selectedUid !== hit.uid) {
          state.selectedUid = hit.uid;
          return OK;
        }
        return rotatePlacement(ctx, state, hit.uid);
      }
      function toggleHole(state, ctx, x, y) {
        if (!inBounds(state, x, y)) return fail('点到网格外了');
        if (placementAt(ctx, state, x, y)) return fail('先移走这里的动物');
        var index = cellIndex(state, x, y);
        state.holes[index] = !state.holes[index];
        return OK;
      }

      /** 原地旋转：优先保持锚点，放不下就尝试四周 1 格内平移。 */
      function rotatePlacement(ctx, state, uid) {
        var placement = state.placements.find(function (item) {
          return item.uid === uid;
        });
        if (!placement) return fail('没有选中的动物');
        var shape = ctx.shapes.get(placement.shapeId);
        if (!shape) return fail('形状不存在');
        var rotation = (placement.rotation + 1) % 4;
        var offsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
        var _loop = function _loop() {
            var _offsets$_i = _offsets[_i],
              dx = _offsets$_i[0],
              dy = _offsets$_i[1];
            var anchor = [placement.anchor[0] + dx, placement.anchor[1] + dy];
            var cells = shapeCells(shape, rotation).map(function (_ref3) {
              var cx = _ref3[0],
                cy = _ref3[1];
              return [anchor[0] + cx, anchor[1] + cy];
            });
            if (canPlaceCells(state, ctx, cells, uid).ok) {
              placement.rotation = rotation;
              placement.anchor = anchor;
              state.selectedUid = uid;
              return {
                v: OK
              };
            }
          },
          _ret;
        for (var _i = 0, _offsets = offsets; _i < _offsets.length; _i++) {
          _ret = _loop();
          if (_ret) return _ret.v;
        }
        return fail('旋转后放不下，先挪开一点');
      }
      function rotateSelected(ctx, state) {
        if (!state.selectedUid) return fail('先点一只动物');
        return rotatePlacement(ctx, state, state.selectedUid);
      }
      function removeSelected(state) {
        if (!state.selectedUid) return fail('先点一只动物');
        state.placements = state.placements.filter(function (placement) {
          return placement.uid !== state.selectedUid;
        });
        state.selectedUid = null;
        return OK;
      }
      function setTool(state, tool) {
        state.tool = tool;
        if (tool === 'hole') state.selectedUid = null;
      }
      function setShape(state, ctx, shapeId) {
        if (!ctx.shapes.has(shapeId)) return fail('形状不存在');
        if (animalsForShape(ctx, shapeId).length === 0) return fail('这个形状还没绑定动物');
        state.shapeId = shapeId;
        state.tool = 'place';
        return OK;
      }
      function rotateBrush(state) {
        state.rotation = (state.rotation + 1) % 4;
      }

      /** 改尺寸：保留仍在范围内的洞与动物，越界的丢弃。 */
      function resize(ctx, state, rows, cols) {
        var height = clampInt(rows, EDITOR_MIN_SIZE, EDITOR_MAX_SIZE);
        var width = clampInt(cols, EDITOR_MIN_SIZE, EDITOR_MAX_SIZE);
        if (height * width > MAX_GRID_CELLS) return fail("\u7F51\u683C\u6700\u591A " + MAX_GRID_CELLS + " \u683C\uFF08\u73B0\u5728 " + height * width + "\uFF09");
        var holes = new Array(height * width).fill(false);
        for (var y = 0; y < Math.min(height, state.rows); y++) {
          for (var x = 0; x < Math.min(width, state.cols); x++) {
            holes[y * width + x] = state.holes[y * state.cols + x] === true;
          }
        }
        var kept = [];
        var _loop2 = function _loop2() {
          var placement = _step8.value;
          var shape = ctx.shapes.get(placement.shapeId);
          if (!shape) return 1; // continue
          var cells = shapeCells(shape, placement.rotation).map(function (_ref4) {
            var cx = _ref4[0],
              cy = _ref4[1];
            return [placement.anchor[0] + cx, placement.anchor[1] + cy];
          });
          var inside = cells.every(function (_ref5) {
            var x = _ref5[0],
              y = _ref5[1];
            return x >= 0 && y >= 0 && x < width && y < height && holes[y * width + x] !== true;
          });
          if (inside) kept.push(placement);
        };
        for (var _iterator8 = _createForOfIteratorHelperLoose(state.placements), _step8; !(_step8 = _iterator8()).done;) {
          if (_loop2()) continue;
        }
        state.rows = height;
        state.cols = width;
        state.holes = holes;
        state.placements = kept;
        if (state.selectedUid && !kept.some(function (placement) {
          return placement.uid === state.selectedUid;
        })) {
          state.selectedUid = null;
        }
        return OK;
      }
      function setLevelNo(state, levelNo) {
        state.levelNo = clampInt(levelNo, EDITOR_MIN_LEVEL_NO, EDITOR_MAX_LEVEL_NO);
      }
      function statsOf(ctx, state) {
        var terrain = 0;
        for (var _iterator9 = _createForOfIteratorHelperLoose(state.holes), _step9; !(_step9 = _iterator9()).done;) {
          var hole = _step9.value;
          if (!hole) terrain++;
        }
        var placed = 0;
        var perAnimal = new Map();
        for (var _iterator10 = _createForOfIteratorHelperLoose(state.placements), _step10; !(_step10 = _iterator10()).done;) {
          var _perAnimal$get;
          var placement = _step10.value;
          var shape = ctx.shapes.get(placement.shapeId);
          if (shape) placed += shape.cellCount;
          perAnimal.set(placement.animalId, ((_perAnimal$get = perAnimal.get(placement.animalId)) != null ? _perAnimal$get : 0) + 1);
        }
        return {
          rows: state.rows,
          cols: state.cols,
          terrain: terrain,
          placed: placed,
          remaining: terrain - placed,
          instances: state.placements.length,
          perAnimal: [].concat(perAnimal.entries()).map(function (_ref6) {
            var _ctx$animals$get$name, _ctx$animals$get;
            var animalId = _ref6[0],
              count = _ref6[1];
            return {
              animalId: animalId,
              name: (_ctx$animals$get$name = (_ctx$animals$get = ctx.animals.get(animalId)) == null ? void 0 : _ctx$animals$get.name) != null ? _ctx$animals$get$name : animalId,
              count: count
            };
          })
        };
      }

      /** 导出前的硬校验；返回中文提示，空数组 = 可以导出。 */
      function issuesOf(ctx, state) {
        var issues = [];
        var stats = statsOf(ctx, state);
        if (state.placements.length === 0) issues.push('还没有放动物');
        if (stats.instances > MAX_LEVEL_ANIMALS) issues.push("\u5B9E\u4F8B\u6570 " + stats.instances + " \u8D85\u8FC7\u4E0A\u9650 " + MAX_LEVEL_ANIMALS);
        for (var _iterator11 = _createForOfIteratorHelperLoose(stats.perAnimal), _step11; !(_step11 = _iterator11()).done;) {
          var row = _step11.value;
          if (row.count > MAX_INSTANCES_PER_ANIMAL) {
            issues.push(row.name + " \u653E\u4E86 " + row.count + " \u6B21\uFF0C\u5355\u5173\u6700\u591A " + MAX_INSTANCES_PER_ANIMAL + " \u6B21");
          }
        }
        if (stats.remaining > 0) issues.push("\u8FD8\u6709 " + stats.remaining + " \u683C\u6CA1\u653E\u52A8\u7269");
        if (stats.remaining < 0) issues.push("\u52A8\u7269\u683C\u6570\u6BD4\u5730\u5F62\u591A " + -stats.remaining + " \u683C");
        if (state.placements.length > 0 && !ctx.shapes.has(state.shapeId)) issues.push('当前形状不存在');
        return issues;
      }
      function snapshot(state) {
        return {
          levelNo: state.levelNo,
          rows: state.rows,
          cols: state.cols,
          holes: [].concat(state.holes),
          placements: state.placements.map(function (placement) {
            return _extends({}, placement, {
              anchor: [].concat(placement.anchor)
            });
          }),
          shapeId: state.shapeId,
          rotation: state.rotation,
          selectedUid: state.selectedUid,
          nextUid: state.nextUid
        };
      }
      function restore(state, snap) {
        state.levelNo = snap.levelNo;
        state.rows = snap.rows;
        state.cols = snap.cols;
        state.holes = [].concat(snap.holes);
        state.placements = snap.placements.map(function (placement) {
          return _extends({}, placement, {
            anchor: [].concat(placement.anchor)
          });
        });
        state.shapeId = snap.shapeId;
        state.rotation = snap.rotation;
        state.selectedUid = snap.selectedUid;
        state.nextUid = snap.nextUid;
      }
      function toDraft(state) {
        var holes = [];
        for (var y = 0; y < state.rows; y++) {
          for (var x = 0; x < state.cols; x++) {
            if (state.holes[y * state.cols + x] === true) holes.push([x, y]);
          }
        }
        return {
          format: 'animal-lineup/level-draft@1',
          id: levelIdOf(state),
          rows: state.rows,
          cols: state.cols,
          holes: holes,
          animals: state.placements.map(function (placement) {
            return {
              animalId: placement.animalId,
              shapeId: placement.shapeId,
              rotation: placement.rotation,
              anchor: [placement.anchor[0], placement.anchor[1]]
            };
          })
        };
      }
      var letterOf = function letterOf(index) {
        var _alphabet$index;
        var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        return (_alphabet$index = alphabet[index]) != null ? _alphabet$index : '?';
      };

      /** 文本图：一眼能看懂地形、洞和每只动物的形状；导出 `.txt` 用。 */
      function toSketch(ctx, state) {
        var stats = statsOf(ctx, state);
        var sorted = [].concat(state.placements).sort(function (a, b) {
          return a.anchor[1] - b.anchor[1] || a.anchor[0] - b.anchor[0];
        });
        var grid = [];
        for (var y = 0; y < state.rows; y++) {
          var row = [];
          for (var x = 0; x < state.cols; x++) row.push(state.holes[y * state.cols + x] === true ? '#' : '.');
          grid.push(row);
        }
        var legend = [];
        sorted.forEach(function (placement, index) {
          var _animal$name;
          var letter = letterOf(index);
          var shape = ctx.shapes.get(placement.shapeId);
          var animal = ctx.animals.get(placement.animalId);
          if (shape) {
            for (var _iterator12 = _createForOfIteratorHelperLoose(shapeCells(shape, placement.rotation)), _step12; !(_step12 = _iterator12()).done;) {
              var _step12$value = _step12.value,
                cx = _step12$value[0],
                cy = _step12$value[1];
              var _x2 = placement.anchor[0] + cx;
              var _y2 = placement.anchor[1] + cy;
              var _row = grid[_y2];
              if (_row && _row[_x2] !== undefined) _row[_x2] = letter;
            }
          }
          legend.push(letter + " = " + placement.animalId + " " + ((_animal$name = animal == null ? void 0 : animal.name) != null ? _animal$name : '') + " (" + placement.shapeId + ") r" + placement.rotation + " @" + placement.anchor[0] + "," + placement.anchor[1]);
        });
        var lines = [levelIdOf(state) + "  " + state.rows + "x" + state.cols + "  N=" + stats.terrain + "  \u5B9E\u4F8B=" + stats.instances, "" + '-'.repeat(state.cols)].concat(grid.map(function (row) {
          return row.join('');
        }), ["" + '-'.repeat(state.cols)], legend);
        if (stats.remaining > 0) lines.push("! \u8FD8\u6709 " + stats.remaining + " \u683C\u6CA1\u653E\u52A8\u7269");
        return lines.join('\n') + '\n';
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/LevelEditorView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './levelEditor.ts', './nodes.ts', './style.ts', './theme.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, tapCell, snapshot, restore, resize, setLevelNo, issuesOf, levelIdOf, toDraft, toSketch, setTool, rotateSelected, rotateBrush, removeSelected, statsOf, availableShapes, createEditorState, setShape, makeButton, newLayer, addGraphics, LabelPool, fillRound, strokeRound, animalColor, mix;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      tapCell = module.tapCell;
      snapshot = module.snapshot;
      restore = module.restore;
      resize = module.resize;
      setLevelNo = module.setLevelNo;
      issuesOf = module.issuesOf;
      levelIdOf = module.levelIdOf;
      toDraft = module.toDraft;
      toSketch = module.toSketch;
      setTool = module.setTool;
      rotateSelected = module.rotateSelected;
      rotateBrush = module.rotateBrush;
      removeSelected = module.removeSelected;
      statsOf = module.statsOf;
      availableShapes = module.availableShapes;
      createEditorState = module.createEditorState;
      setShape = module.setShape;
    }, function (module) {
      makeButton = module.makeButton;
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      strokeRound = module.strokeRound;
    }, function (module) {
      animalColor = module.animalColor;
      mix = module.mix;
    }],
    execute: function () {
      cclegacy._RF.push({}, "8eda8TFD3tKobBTy5gwhWiR", "LevelEditorView", undefined);
      var HEADER_Y = 40;
      var GRID_Y = 300;
      var GRID_MAX = 660;
      var STATS_Y = 966;
      var MESSAGE_Y = 998;
      var TOOLBAR_Y = 1032;
      var PALETTE_Y = 1106;
      var PALETTE_ROWS = 2;
      var PALETTE_PER_ROW = 5;
      var LevelEditorView = exports('LevelEditorView', /*#__PURE__*/function () {
        function LevelEditorView(parent, visibleWidth, visibleHeight, deps, theme) {
          this.root = void 0;
          this.g = void 0;
          this.labels = void 0;
          this.deps = void 0;
          this.ctx = void 0;
          this.shapes = void 0;
          this.visibleWidth = void 0;
          this.visibleHeight = void 0;
          this.state = void 0;
          this.history = [];
          this.theme = void 0;
          this.palette = [];
          this.gridRect = {
            x: 0,
            y: 0,
            width: 0,
            height: 0
          };
          this.cellSize = 0;
          this.message = '';
          this.press = null;
          this.holeButton = null;
          this.deps = deps;
          this.visibleWidth = visibleWidth;
          this.visibleHeight = visibleHeight;
          this.theme = theme;
          this.shapes = availableShapes({
            shapes: new Map(deps.shapes.map(function (s) {
              return [s.id, s];
            })),
            animals: new Map(deps.animals.map(function (a) {
              return [a.id, a];
            }))
          });
          this.ctx = {
            shapes: new Map(deps.shapes.map(function (shape) {
              return [shape.id, shape];
            })),
            animals: new Map(deps.animals.map(function (animal) {
              return [animal.id, animal];
            }))
          };
          this.state = createEditorState(this.ctx, 5, 5, deps.defaultLevelNo);
          this.root = newLayer('LevelEditorLayer', parent, visibleWidth, visibleHeight);
          this.g = addGraphics(this.root);
          this.labels = new LabelPool(this.root, visibleHeight);
          this.buildButtons();
          this.root.active = false;
        }
        var _proto = LevelEditorView.prototype;
        _proto.open = function open(theme) {
          var _profilerApi;
          this.theme = theme;
          this.message = '';
          this.root.active = true;
          (_profilerApi = profilerApi()) == null || _profilerApi.hideStats == null || _profilerApi.hideStats();
          this.render();
        };
        _proto.close = function close() {
          var _profilerApi2;
          this.root.active = false;
          (_profilerApi2 = profilerApi()) == null || _profilerApi2.showStats == null || _profilerApi2.showStats();
        };
        _proto.touchStart = function touchStart(point) {
          this.press = point;
        };
        _proto.touchEnd = function touchEnd(point) {
          var start = this.press;
          this.press = null;
          if (!start) return;
          if (Math.abs(start.x - point.x) > 14 || Math.abs(start.y - point.y) > 14) return;
          this.tap(point);
        };
        _proto.touchCancel = function touchCancel() {
          this.press = null;
        }

        // ---------------------------------------------------------------- 交互
        ;

        _proto.tap = function tap(point) {
          var _this = this;
          if (this.inside(this.gridRect, point)) {
            var x = Math.floor((point.x - this.gridRect.x) / this.cellSize);
            var y = Math.floor((point.y - this.gridRect.y) / this.cellSize);
            this.mutate(function () {
              return tapCell(_this.ctx, _this.state, x, y);
            });
            return;
          }
          var _loop = function _loop() {
              var item = _step.value;
              if (_this.inside(item.rect, point)) {
                _this.mutate(function () {
                  return setShape(_this.state, _this.ctx, item.shape.id);
                });
                return {
                  v: void 0
                };
              }
            },
            _ret;
          for (var _iterator = _createForOfIteratorHelperLoose(this.palette), _step; !(_step = _iterator()).done;) {
            _ret = _loop();
            if (_ret) return _ret.v;
          }
        };
        _proto.mutate = function mutate(action) {
          var before = snapshot(this.state);
          var result = action();
          if (!result.ok) {
            var _result$error;
            this.message = (_result$error = result.error) != null ? _result$error : '操作失败';
            this.render();
            return;
          }
          this.history.push(before);
          if (this.history.length > 40) this.history.shift();
          this.message = '';
          this.render();
        };
        _proto.undo = function undo() {
          var snap = this.history.pop();
          if (!snap) {
            this.message = '没有可撤销的操作';
            this.render();
            return;
          }
          restore(this.state, snap);
          this.message = '';
          this.render();
        };
        _proto.stepRows = function stepRows(delta) {
          this.applyResize(this.state.rows + delta, this.state.cols);
        };
        _proto.stepCols = function stepCols(delta) {
          this.applyResize(this.state.rows, this.state.cols + delta);
        };
        _proto.applyResize = function applyResize(rows, cols) {
          var before = snapshot(this.state);
          var result = resize(this.ctx, this.state, rows, cols);
          if (!result.ok) {
            var _result$error2;
            this.message = (_result$error2 = result.error) != null ? _result$error2 : '改不了尺寸';
            this.render();
            return;
          }
          this.history.push(before);
          this.render();
        };
        _proto.stepLevel = function stepLevel(delta) {
          var before = snapshot(this.state);
          setLevelNo(this.state, this.state.levelNo + delta);
          this.history.push(before);
          this.render();
        };
        _proto.exportFiles = function exportFiles() {
          var issues = issuesOf(this.ctx, this.state);
          if (issues.length > 0) {
            this.message = issues[0];
            this.render();
            return;
          }
          var id = levelIdOf(this.state);
          var json = JSON.stringify(toDraft(this.state), null, 2) + '\n';
          var sketch = toSketch(this.ctx, this.state);
          var a = this.deps.saveFile(id + ".json", json);
          var b = this.deps.saveFile(id + ".txt", sketch);
          this.message = a.ok && b.ok ? id + ".json / " + id + ".txt \u5DF2\u5BFC\u51FA" : a.detail || b.detail;
          this.render();
        }

        // ---------------------------------------------------------------- 构建
        ;

        _proto.buildButtons = function buildButtons() {
          var _this2 = this;
          var add = function add(rect, text, onClick) {
            return makeButton(_this2.root, rect, text, _this2.visibleHeight, onClick, {
              fontSize: 24,
              fill: _this2.theme.secondary,
              lip: _this2.theme.secondaryLip,
              textColor: _this2.theme.secondaryText,
              radius: 16
            });
          };
          add({
            x: 30,
            y: HEADER_Y,
            width: 150,
            height: 64
          }, '返回', function () {
            return _this2.deps.onClose();
          });
          add({
            x: 540,
            y: HEADER_Y,
            width: 180,
            height: 64
          }, '导出', function () {
            return _this2.exportFiles();
          });
          add({
            x: 270,
            y: 118,
            width: 60,
            height: 52
          }, '−', function () {
            return _this2.stepLevel(-1);
          });
          add({
            x: 338,
            y: 118,
            width: 60,
            height: 52
          }, '+', function () {
            return _this2.stepLevel(1);
          });
          add({
            x: 530,
            y: 182,
            width: 56,
            height: 48
          }, '−', function () {
            return _this2.stepRows(-1);
          });
          add({
            x: 594,
            y: 182,
            width: 56,
            height: 48
          }, '+', function () {
            return _this2.stepRows(1);
          });
          add({
            x: 530,
            y: 238,
            width: 56,
            height: 48
          }, '−', function () {
            return _this2.stepCols(-1);
          });
          add({
            x: 594,
            y: 238,
            width: 56,
            height: 48
          }, '+', function () {
            return _this2.stepCols(1);
          });
          this.holeButton = add({
            x: 30,
            y: TOOLBAR_Y,
            width: 160,
            height: 64
          }, '洞:关', function () {
            _this2.mutate(function () {
              setTool(_this2.state, _this2.state.tool === 'hole' ? 'place' : 'hole');
              return {
                ok: true
              };
            });
          });
          add({
            x: 200,
            y: TOOLBAR_Y,
            width: 160,
            height: 64
          }, '旋转', function () {
            return _this2.mutate(function () {
              if (_this2.state.selectedUid) return rotateSelected(_this2.ctx, _this2.state);
              rotateBrush(_this2.state);
              return {
                ok: true
              };
            });
          });
          add({
            x: 370,
            y: TOOLBAR_Y,
            width: 160,
            height: 64
          }, '删除', function () {
            return _this2.mutate(function () {
              return removeSelected(_this2.state);
            });
          });
          add({
            x: 540,
            y: TOOLBAR_Y,
            width: 180,
            height: 64
          }, '撤销', function () {
            return _this2.undo();
          });
        }

        // ---------------------------------------------------------------- 渲染
        ;

        _proto.inside = function inside(rect, point) {
          return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
        };
        _proto.render = function render() {
          var theme = this.theme;
          var g = this.g;
          g.clear();
          this.labels.hideFrom(0);
          fillRound(g, {
            x: 0,
            y: 0,
            width: this.visibleWidth,
            height: this.visibleHeight
          }, this.visibleHeight, theme.bg);
          this.labels.place(0, {
            x: 190,
            y: 44,
            width: 340,
            height: 60
          }, '关卡编辑器', {
            fontSize: 32,
            color: theme.text,
            visibleHeight: this.visibleHeight
          });
          this.labels.place(1, {
            x: 30,
            y: 118,
            width: 230,
            height: 52
          }, "\u5173\u5361 " + levelIdOf(this.state), {
            fontSize: 26,
            color: theme.text,
            align: 'left',
            visibleHeight: this.visibleHeight
          });
          this.labels.place(2, {
            x: 400,
            y: 182,
            width: 120,
            height: 48
          }, "\u884C " + this.state.rows, {
            fontSize: 24,
            color: theme.muted,
            align: 'left',
            visibleHeight: this.visibleHeight
          });
          this.labels.place(3, {
            x: 400,
            y: 238,
            width: 120,
            height: 48
          }, "\u5217 " + this.state.cols, {
            fontSize: 24,
            color: theme.muted,
            align: 'left',
            visibleHeight: this.visibleHeight
          });
          this.renderPalette(theme);
          this.renderGrid(theme);
          var stats = statsOf(this.ctx, this.state);
          this.labels.place(4, {
            x: 30,
            y: STATS_Y,
            width: 690,
            height: 30
          }, "N=" + stats.terrain + "  \u5DF2\u653E=" + stats.placed + "  \u5B9E\u4F8B=" + stats.instances + "  \u5269\u4F59=" + stats.remaining, {
            fontSize: 22,
            color: theme.muted,
            align: 'left',
            visibleHeight: this.visibleHeight
          });
          this.labels.place(5, {
            x: 30,
            y: MESSAGE_Y,
            width: 690,
            height: 30
          }, this.message, {
            fontSize: 22,
            color: this.message.includes('已导出') ? theme.success : theme.accent,
            align: 'left',
            visibleHeight: this.visibleHeight
          });
          if (this.holeButton) {
            this.holeButton.label.string = this.state.tool === 'hole' ? '洞:开' : '洞:关';
          }
        };
        _proto.renderGrid = function renderGrid(theme) {
          var _this3 = this;
          var cols = this.state.cols;
          var rows = this.state.rows;
          var cell = Math.max(16, Math.min(96, Math.floor(Math.min(GRID_MAX / cols, GRID_MAX / rows))));
          this.cellSize = cell;
          var width = cols * cell;
          this.gridRect = {
            x: Math.floor((this.visibleWidth - width) / 2),
            y: GRID_Y,
            width: width,
            height: rows * cell
          };
          fillRound(this.g, this.gridRect, this.visibleHeight, theme.board, 255, 12);
          var owner = new Map();
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.state.placements), _step2; !(_step2 = _iterator2()).done;) {
            var placement = _step2.value;
            var _shape = this.ctx.shapes.get(placement.shapeId);
            if (!_shape) continue;
            for (var _iterator4 = _createForOfIteratorHelperLoose((_shape$rotations$plac = _shape.rotations[placement.rotation]) != null ? _shape$rotations$plac : _shape.cells), _step4; !(_step4 = _iterator4()).done;) {
              var _shape$rotations$plac;
              var _step4$value = _step4.value,
                _cx = _step4$value[0],
                _cy = _step4$value[1];
              owner.set((placement.anchor[1] + _cy) * cols + (placement.anchor[0] + _cx), placement.animalId);
            }
          }
          for (var y = 0; y < rows; y++) {
            for (var x = 0; x < cols; x++) {
              var hole = this.state.holes[y * cols + x] === true;
              var animalId = owner.get(y * cols + x);
              var color = hole ? theme.hole : animalId ? animalColor(animalId) : mix(theme.cell, theme.board, 0.15);
              var rect = {
                x: this.gridRect.x + x * cell + 1,
                y: this.gridRect.y + y * cell + 1,
                width: cell - 2,
                height: cell - 2
              };
              fillRound(this.g, rect, this.visibleHeight, color, 255, Math.min(8, cell / 5));
            }
          }

          // 选中框
          var selected = this.state.placements.find(function (placement) {
            return placement.uid === _this3.state.selectedUid;
          });
          if (selected) {
            var shape = this.ctx.shapes.get(selected.shapeId);
            if (shape) {
              for (var _iterator3 = _createForOfIteratorHelperLoose((_shape$rotations$sele = shape.rotations[selected.rotation]) != null ? _shape$rotations$sele : shape.cells), _step3; !(_step3 = _iterator3()).done;) {
                var _shape$rotations$sele;
                var _step3$value = _step3.value,
                  cx = _step3$value[0],
                  cy = _step3$value[1];
                var _rect = {
                  x: this.gridRect.x + (selected.anchor[0] + cx) * cell + 1,
                  y: this.gridRect.y + (selected.anchor[1] + cy) * cell + 1,
                  width: cell - 2,
                  height: cell - 2
                };
                strokeRound(this.g, _rect, this.visibleHeight, theme.accent, 255, Math.min(8, cell / 5), 3);
              }
            }
          }

          // 每只动物的 emoji（一次渲染一个，放在包围盒左上格）
          this.state.placements.forEach(function (placement, index) {
            var _animal$emoji;
            var shape = _this3.ctx.shapes.get(placement.shapeId);
            if (!shape) return;
            var animal = _this3.ctx.animals.get(placement.animalId);
            _this3.labels.place(100 + index, {
              x: _this3.gridRect.x + placement.anchor[0] * cell,
              y: _this3.gridRect.y + placement.anchor[1] * cell,
              width: cell,
              height: cell
            }, (_animal$emoji = animal == null ? void 0 : animal.emoji) != null ? _animal$emoji : '🐾', {
              fontSize: Math.max(14, Math.min(40, Math.floor(cell * 0.7))),
              color: theme.text,
              visibleHeight: _this3.visibleHeight
            });
          });
          this.labels.hideFrom(100 + this.state.placements.length);
        };
        _proto.renderPalette = function renderPalette(theme) {
          this.palette = [];
          var shapes = this.shapes;
          var itemWidth = 126;
          var itemHeight = 98;
          var gapX = 12;
          var gapY = 10;
          for (var i = 0; i < shapes.length; i++) {
            var _animal$emoji2, _animal$emoji3;
            var shape = shapes[i];
            var row = Math.floor(i / PALETTE_PER_ROW);
            var col = i % PALETTE_PER_ROW;
            if (row >= PALETTE_ROWS) break;
            var rect = {
              x: 30 + col * (itemWidth + gapX),
              y: PALETTE_Y + row * (itemHeight + gapY),
              width: itemWidth,
              height: itemHeight
            };
            var selected = shape.id === this.state.shapeId && this.state.tool === 'place';
            fillRound(this.g, rect, this.visibleHeight, selected ? mix(theme.cardTop, theme.accent, 0.22) : theme.cardTop, 255, 14);
            if (selected) strokeRound(this.g, rect, this.visibleHeight, theme.accent, 255, 14, 3);
            this.drawMiniShape(shape, rect, theme);
            var animal = this.ctx.animals.get(this.firstAnimalOf(shape.id));
            this.labels.place(6 + i, {
              x: rect.x + 8,
              y: rect.y + rect.height - 30,
              width: rect.width - 16,
              height: 24
            }, ((_animal$emoji2 = animal == null ? void 0 : animal.emoji) != null ? _animal$emoji2 : '') + " " + shape.id, {
              fontSize: 20,
              color: theme.text,
              visibleHeight: this.visibleHeight
            });
            this.palette.push({
              shape: shape,
              emoji: (_animal$emoji3 = animal == null ? void 0 : animal.emoji) != null ? _animal$emoji3 : '',
              rect: rect
            });
          }
          this.labels.hideFrom(6 + this.palette.length);
        };
        _proto.drawMiniShape = function drawMiniShape(shape, rect, theme) {
          var cells = shape.cells;
          var maxX = 0;
          var maxY = 0;
          for (var _iterator5 = _createForOfIteratorHelperLoose(cells), _step5; !(_step5 = _iterator5()).done;) {
            var _step5$value = _step5.value,
              x = _step5$value[0],
              y = _step5$value[1];
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
          var unit = Math.min(46 / (maxX + 1), 40 / (maxY + 1));
          var originX = rect.x + (rect.width - (maxX + 1) * unit) / 2;
          var originY = rect.y + 12;
          for (var _iterator6 = _createForOfIteratorHelperLoose(cells), _step6; !(_step6 = _iterator6()).done;) {
            var _step6$value = _step6.value,
              _x = _step6$value[0],
              _y = _step6$value[1];
            var cell = {
              x: originX + _x * unit,
              y: originY + _y * unit,
              width: unit - 2,
              height: unit - 2
            };
            fillRound(this.g, cell, this.visibleHeight, mix(theme.cell, theme.text, 0.12), 255, 4);
          }
        };
        _proto.firstAnimalOf = function firstAnimalOf(shapeId) {
          for (var _iterator7 = _createForOfIteratorHelperLoose(this.ctx.animals.values()), _step7; !(_step7 = _iterator7()).done;) {
            var animal = _step7.value;
            if (animal.shapeId === shapeId) return animal.id;
          }
          return '';
        };
        _createClass(LevelEditorView, [{
          key: "active",
          get: function get() {
            return this.root.active;
          }
        }]);
        return LevelEditorView;
      }());

      /** 调试构建会显示左下角 FPS 面板，打开编辑器时临时收起（退出后恢复）。 */
      function profilerApi() {
        var _g$cc$profiler, _g$cc;
        var g = globalThis;
        return (_g$cc$profiler = (_g$cc = g.cc) == null ? void 0 : _g$cc.profiler) != null ? _g$cc$profiler : null;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/LevelSelectScreen.ts", ['cc', './nodes.ts', './style.ts', './theme.ts'], function (exports) {
  var cclegacy, makeLabelNode, drawPaw, withAlpha;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      makeLabelNode = module.makeLabelNode;
    }, function (module) {
      drawPaw = module.drawPaw;
    }, function (module) {
      withAlpha = module.withAlpha;
    }],
    execute: function () {
      exports('renderLevelSelect', renderLevelSelect);
      cclegacy._RF.push({}, "b18f9co9bxP6Zm8KxcDthM+", "LevelSelectScreen", undefined);
      function renderLevelSelect(ui, data) {
        var panel = {
          x: data.layout.offsetX + 30,
          y: 160,
          width: 690,
          height: 1000
        };
        ui.panel(panel, data);
        ui.labels.place(0, {
          x: panel.x,
          y: panel.y + 22,
          width: panel.width,
          height: 64
        }, data.textOf('levelSelect.title'), {
          fontSize: 44,
          color: data.palette.text,
          shadow: data.palette.isDark,
          visibleHeight: ui.visibleHeight
        });
        ui.drawAnimalArt({
          x: panel.x + 34,
          y: panel.y - 76,
          width: 130,
          height: 124
        }, 'A08');
        ui.drawAnimalArt({
          x: panel.x + panel.width - 164,
          y: panel.y - 76,
          width: 130,
          height: 124
        }, 'A01');
        var cols = 5;
        var cellW = (panel.width - 60) / cols;
        var cellH = 112;
        data.levelIds.forEach(function (levelId, i) {
          var row = Math.floor(i / cols);
          var col = i % cols;
          var rect = {
            x: panel.x + 30 + col * cellW + 5,
            y: panel.y + 104 + row * (cellH + 10),
            width: cellW - 10,
            height: cellH
          };
          var unlocked = data.isUnlocked(levelId);
          var isCurrent = data.currentLevelId === levelId;
          ui.button(rect, '', function () {
            return ui.callbacks.onStartLevel(levelId);
          }, data, unlocked ? 'primary' : 'secondary', 34, isCurrent ? data.palette.accent : undefined);
          makeLabelNode(ui.content, {
            x: rect.x,
            y: rect.y + 14,
            width: rect.width,
            height: 48
          }, String(Number(levelId.slice(1))), {
            fontSize: 34,
            bold: true,
            color: unlocked ? data.palette.text : withAlpha(data.palette.text, 0.55),
            visibleHeight: ui.visibleHeight
          });
        });
        // 所有关卡按钮都创建之后再加装饰层，避免后续按钮遮住星星。
        data.levelIds.forEach(function (levelId, i) {
          var x = panel.x + 30 + (i % cols + 0.5) * cellW;
          var y = panel.y + 187 + Math.floor(i / cols) * (cellH + 10);
          if (data.isUnlocked(levelId)) {
            ui.drawStars({
              x: x - 50,
              y: y - 17,
              width: 100,
              height: 34
            }, data.starsOf(levelId), 11, 26, data);
          } else {
            drawPaw(ui.decorGraphics(), x, y, ui.visibleHeight, 27, withAlpha(data.palette.hole, 0.56));
          }
        });
        ui.button({
          x: panel.x + 30,
          y: panel.y + panel.height - 96,
          width: panel.width - 60,
          height: 80
        }, data.textOf('common.close'), ui.callbacks.onHome, data, 'ghost', 28);
        ui.labels.hideFrom(1);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/loadLoaf.ts", ['cc', './catMesh.ts'], function (exports) {
  var cclegacy, resources, BufferAsset, installLoaf;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      resources = module.resources;
      BufferAsset = module.BufferAsset;
    }, function (module) {
      installLoaf = module.installLoaf;
    }],
    execute: function () {
      exports('loadLoaf', loadLoaf);
      cclegacy._RF.push({}, "4f20fh7mYxEbKB5oOjX73Nb", "loadLoaf", undefined);
      var bakedCats = exports('bakedCats', ['A01']);
      var loading = new Map();
      function loadLoaf(id) {
        if (id === void 0) {
          id = 'A01';
        }
        var existing = loading.get(id);
        if (existing) return existing;
        var task = new Promise(function (resolve, reject) {
          resources.load("art/" + id.toLowerCase() + "-loaf", BufferAsset, function (err, asset) {
            if (err) return reject(err);
            try {
              installLoaf(asset.buffer(), id);
              resolve();
            } catch (error) {
              reject(error);
            }
          });
        })["catch"](function (error) {
          console.warn('Using procedural cat', id, error);
          loading["delete"](id);
        });
        loading.set(id, task);
        return task;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/loafMotion.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('loafPose', loafPose);
      cclegacy._RF.push({}, "9355cPK6ElHKokJaM7rpFSt", "loafMotion", undefined); // 8×8 Cycles atlas. The first 48 poses loop. Pickup holds the last pose
      // while the pointer is down, and the landing smile resolves to pose zero.
      function loafPose(state, elapsedMs) {
        var ms = Math.max(0, elapsedMs);
        if (state === 'pickup') return 48 + Math.min(7, Math.floor(ms / 32));
        if (state === 'land' && ms < 400) return 56 + Math.floor(ms / 50);
        return Math.floor((ms - (state === 'land' ? 400 : 0)) / 62.5) % 48;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/main", ['./ads.ts', './clock.ts', './daily.ts', './economy.ts', './gameState.ts', './guide.ts', './levelEditor.ts', './save.ts', './session.ts', './stamina.ts', './telemetry.ts', './board.ts', './constants.ts', './hint.ts', './shape.ts', './stars.ts', './types.ts', './bundled.generated.ts', './config.ts', './index.ts', './mock.ts', './platform.ts', './wechat.ts', './BoardView.ts', './CatPreview.ts', './CatRenderer.ts', './GameEntry.ts', './HudView.ts', './LevelEditorView.ts', './MeadowPreview.ts', './ScreenView.ts', './TrayView.ts', './animalArt.ts', './artSprites.ts', './boardMath.ts', './catMesh.ts', './inputController.ts', './layout.ts', './loadLoaf.ts', './loafMotion.ts', './meadowHit.ts', './nodes.ts', './rotateQueue.ts', './GalleryScreen.ts', './HomeScreen.ts', './LevelSelectScreen.ts', './PauseScreen.ts', './ResultScreen.ts', './ScreenPainter.ts', './SettingsScreen.ts', './SkinShopScreen.ts', './style.ts', './theme.ts', './viewport.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
  };
});

System.register("chunks:///_virtual/meadowHit.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('meadowHit', meadowHit);
      cclegacy._RF.push({}, "5a8c5wgzPNIR4B78E/cSRAi", "meadowHit", undefined);
      /**
       * 花园草地棋盘的点击命中（设计稿 941x1672，左上原点）。纯函数，不 import cc，可单测。
       */

      var MEADOW_DESIGN_W = exports('MEADOW_DESIGN_W', 941);
      var MEADOW_DESIGN_H = exports('MEADOW_DESIGN_H', 1672);

      /** 棋盘左上角与格子尺寸（设计稿坐标）。 */
      var MEADOW_BOARD_X = exports('MEADOW_BOARD_X', 92);
      var MEADOW_BOARD_Y = exports('MEADOW_BOARD_Y', 286);
      var MEADOW_CELL_W = exports('MEADOW_CELL_W', 250);
      var MEADOW_CELL_H = exports('MEADOW_CELL_H', 245);
      var MEADOW_COLS = exports('MEADOW_COLS', 3);
      var MEADOW_ROWS = exports('MEADOW_ROWS', 3);

      /** 左下角为水塘，不可落子：列 0、行 2。 */
      var MEADOW_POND = exports('MEADOW_POND', [0, 2]);

      /**
       * 设计稿坐标命中棋盘格。
       * @returns [列, 行]（左上为 [0, 0]，向下为行递增）；越界、非有限值或命中水塘返回 null。
       */
      function meadowHit(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
        var right = MEADOW_BOARD_X + MEADOW_COLS * MEADOW_CELL_W;
        var bottom = MEADOW_BOARD_Y + MEADOW_ROWS * MEADOW_CELL_H;
        if (x < MEADOW_BOARD_X || x >= right) return null;
        if (y < MEADOW_BOARD_Y || y >= bottom) return null;
        var col = Math.floor((x - MEADOW_BOARD_X) / MEADOW_CELL_W);
        var row = Math.floor((y - MEADOW_BOARD_Y) / MEADOW_CELL_H);
        if (col === MEADOW_POND[0] && row === MEADOW_POND[1]) return null;
        return [col, row];
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/MeadowPreview.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './loafMotion.ts', './session.ts', './config.ts', './shape.ts', './catMesh.ts', './meadowHit.ts', './bundled.generated.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, Node, director, Camera, Color, profiler, Material, resources, Texture2D, ImageAsset, utils, MeshRenderer, loafPose, Session, shapesForLevel, shapeBBox, shapeCells, renderCatMesh, MEADOW_DESIGN_W, MEADOW_DESIGN_H, MEADOW_CELL_W, MEADOW_CELL_H, MEADOW_BOARD_Y, MEADOW_BOARD_X, meadowHit, LEVELS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      director = module.director;
      Camera = module.Camera;
      Color = module.Color;
      profiler = module.profiler;
      Material = module.Material;
      resources = module.resources;
      Texture2D = module.Texture2D;
      ImageAsset = module.ImageAsset;
      utils = module.utils;
      MeshRenderer = module.MeshRenderer;
    }, function (module) {
      loafPose = module.loafPose;
    }, function (module) {
      Session = module.Session;
    }, function (module) {
      shapesForLevel = module.shapesForLevel;
    }, function (module) {
      shapeBBox = module.shapeBBox;
      shapeCells = module.shapeCells;
    }, function (module) {
      renderCatMesh = module.renderCatMesh;
    }, function (module) {
      MEADOW_DESIGN_W = module.MEADOW_DESIGN_W;
      MEADOW_DESIGN_H = module.MEADOW_DESIGN_H;
      MEADOW_CELL_W = module.MEADOW_CELL_W;
      MEADOW_CELL_H = module.MEADOW_CELL_H;
      MEADOW_BOARD_Y = module.MEADOW_BOARD_Y;
      MEADOW_BOARD_X = module.MEADOW_BOARD_X;
      meadowHit = module.meadowHit;
    }, function (module) {
      LEVELS = module.LEVELS;
    }],
    execute: function () {
      exports('meadowPreview', meadowPreview);
      cclegacy._RF.push({}, "66b7ecf6FdCbIQ4ZI9+6X5Y", "MeadowPreview", undefined);

      // Web-only L001 study. Keep the normal game and platform save completely isolated.
      function meadowPreview(query) {
        var level = LEVELS.find(function (l) {
          return l.id === 'L001';
        });
        var create = function create() {
          return new Session({
            level: level,
            shapes: shapesForLevel(level),
            now: Date.now
          });
        };
        var session = create();
        if (!query.has('empty')) {
          for (var _iterator = _createForOfIteratorHelperLoose(level.solutions[0].slice(0, 2)), _step; !(_step = _iterator()).done;) {
            var p = _step.value;
            session.place(p.uid, p.rotation, p.anchor);
          }
        }
        var root = new Node('MeadowL001');
        director.getScene().addChild(root);
        var camera = root.addComponent(Camera);
        camera.projection = Camera.ProjectionType.ORTHO;
        camera.priority = 100;
        camera.clearColor = new Color(175, 200, 104, 255);
        profiler.hideStats();
        var paint = new Material(),
          scenery = new Material();
        paint.initialize({
          effectName: 'builtin-unlit',
          defines: {
            USE_VERTEX_COLOR: true
          }
        });
        scenery.initialize({
          effectName: 'builtin-unlit',
          defines: {
            USE_TEXTURE: true
          }
        });
        var meshes = new Map();
        function mesh(key, make) {
          var m = meshes.get(key);
          if (!m) {
            m = utils.createMesh(make());
            meshes.set(key, m);
          }
          return m;
        }
        function model(name, material) {
          var node = new Node(name);
          root.addChild(node);
          var renderer = node.addComponent(MeshRenderer);
          renderer.setMaterial(material, 0);
          return {
            node: node,
            renderer: renderer
          };
        }
        var disposed = false;
        resources.load('art/l001-meadow/texture', Texture2D, function (error, texture) {
          if (disposed) return;
          if (error) {
            console.error(error);
            return;
          }
          scenery.setProperty('mainTexture', texture);
          var bg = model('MeadowPlate', scenery);
          bg.node.setPosition(0, 0, -20);
          bg.renderer.mesh = mesh('plate', function () {
            return {
              positions: [-MEADOW_DESIGN_W / 2, MEADOW_DESIGN_H / 2, 0, MEADOW_DESIGN_W / 2, MEADOW_DESIGN_H / 2, 0, MEADOW_DESIGN_W / 2, -MEADOW_DESIGN_H / 2, 0, -MEADOW_DESIGN_W / 2, -MEADOW_DESIGN_H / 2, 0],
              uvs: [0, 0, 1, 0, 1, 1, 0, 1],
              indices: [0, 2, 1, 0, 3, 2]
            };
          });
        });
        var overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;z-index:999;width:941px;height:1672px;transform-origin:0 0;touch-action:none;user-select:none;color:#743d19;font:bold 44px system-ui';
        document.body.appendChild(overlay);
        function fit() {
          var box = document.querySelector('canvas').getBoundingClientRect();
          var scale = Math.min(box.width / MEADOW_DESIGN_W, box.height / MEADOW_DESIGN_H);
          camera.orthoHeight = box.height / scale / 2;
          overlay.style.left = box.left + (box.width - MEADOW_DESIGN_W * scale) / 2 + 'px';
          overlay.style.top = box.top + (box.height - MEADOW_DESIGN_H * scale) / 2 + 'px';
          overlay.style.transform = 'scale(' + scale + ')';
        }
        fit();
        window.addEventListener('resize', fit);
        function control(left, top, width, label, action) {
          var el = document.createElement('button');
          el.style.cssText = 'position:absolute;height:119px;border:3px solid #ffe6aa;border-radius:65px;background:linear-gradient(#fff3ce,#ffd385);box-shadow:0 9px 0 #ce8d41,0 17px 22px #5c421f55,inset 0 5px 7px #fff9;font:inherit;color:inherit;left:' + left + 'px;top:' + top + 'px;width:' + width + 'px';
          el.textContent = label;
          if (action) el.onclick = action;
          overlay.appendChild(el);
          return el;
        }
        var title = control(257, 30, 427, '第 01 关');
        var guide = document.createElement('div');
        guide.style.cssText = 'position:absolute;top:182px;width:100%;text-align:center;font-size:36px;color:white;text-shadow:0 3px 6px #384e14;pointer-events:none';
        guide.textContent = '轻点旋转，拖动猫咪填满草地';
        overlay.appendChild(guide);
        var reset = control(493, 1491, 260, '重新开始', function () {
          session = create();
          layout();
        });
        var undo = control(188, 1491, 260, '撤销', function () {
          session.undo();
          layout();
        });
        var cats = level.animals.map(function (_ref) {
          var uid = _ref.uid,
            animalId = _ref.animalId;
          return _extends({
            uid: uid,
            animalId: animalId
          }, model(uid, paint), {
            x: 0,
            y: 0,
            w: 0,
            h: 0,
            scale: 1
          });
        });
        // The Web study already has a design-space overlay. Use the same poses
        // as the in-game Sprite, keeping the mesh available if image loading fails.
        var loaf = document.createElement('canvas');
        loaf.width = loaf.height = 256;
        loaf.style.cssText = 'position:absolute;pointer-events:none;transform-origin:center';
        var animated = false,
          raf = 0,
          started = 0;
        var state = 'idle';
        resources.load('art/a01-life', ImageAsset, function (error, image) {
          var ctx = loaf.getContext('2d'),
            sheet = image == null ? void 0 : image.data;
          if (disposed || error || !ctx || !sheet || ArrayBuffer.isView(sheet)) return;
          var previous = -1;
          function play() {
            var frame = loafPose(state, performance.now() - started);
            if (frame !== previous) {
              ctx.clearRect(0, 0, 256, 256);
              ctx.drawImage(sheet, frame % 8 * 256, (frame >> 3) * 256, 256, 256, 0, 0, 256, 256);
              previous = frame;
            }
            raf = requestAnimationFrame(play);
          }
          started = performance.now();
          play();
          animated = true;
          overlay.appendChild(loaf);
          layout();
        });
        function position(cat, x, y, scale, lift) {
          if (lift === void 0) {
            lift = false;
          }
          cat.x = x;
          cat.y = y;
          cat.scale = scale;
          cat.node.setPosition(x - MEADOW_DESIGN_W / 2, MEADOW_DESIGN_H / 2 - y, lift ? -6 : -12);
          cat.node.setScale(MEADOW_CELL_W * scale, MEADOW_CELL_H * scale, 1);
          if (animated && cat.animalId === 'A01') {
            if (lift && state !== 'pickup') {
              state = 'pickup';
              started = performance.now();
            }
            if (!lift && state === 'pickup') {
              state = 'land';
              started = performance.now();
            }
            Object.assign(loaf.style, {
              left: x + 'px',
              top: y + 'px',
              width: MEADOW_CELL_W * scale + 'px',
              height: MEADOW_CELL_H * scale + 'px',
              transform: 'rotate(' + session.rotationOf(cat.uid) * 90 + 'deg)'
            });
          }
        }
        function layout() {
          var tray = cats.filter(function (c) {
            return !session.isPlaced(c.uid);
          });
          var _loop = function _loop() {
            var cat = _step2.value;
            var uid = cat.uid,
              animalId = cat.animalId,
              rotation = session.rotationOf(uid);
            var _shapeBBox = shapeBBox(shapeCells(session.shapeOf(uid), rotation)),
              w = _shapeBBox.width,
              h = _shapeBBox.height;
            cat.w = w;
            cat.h = h;
            var p = session.placementOf(uid);
            var shadowOnly = animated && animalId === 'A01';
            cat.renderer.mesh = mesh(uid + '-' + rotation + '-' + !!p + '-' + shadowOnly, function () {
              var _data$colors;
              var data = shadowOnly ? {
                positions: [],
                colors: [],
                indices: []
              } : renderCatMesh(animalId, rotation);
              // Rounded contact patch, with a darker centre below the body.
              var start = data.positions.length / 3;
              data.positions.push(w / 2, h / 2, 0);
              (_data$colors = data.colors).push.apply(_data$colors, p ? [.18, .26, .05, 1] : [.44, .22, .05, 1]);
              for (var j = 0; j < 64; j++) {
                var _data$colors2;
                var a = j * Math.PI / 32;
                var curve = function curve(v) {
                  return Math.sign(v) * Math.pow(Math.abs(v), p ? .28 : .85);
                };
                data.positions.push(w / 2 + (w / 2 - .015) * curve(Math.cos(a)), h / 2 + (h / 2 - .015) * curve(Math.sin(a)), 0);
                (_data$colors2 = data.colors).push.apply(_data$colors2, p ? [.53, .65, .17, 1] : [.99, .78, .49, 1]);
                data.indices.push(start, start + 1 + (j + 1) % 64, start + 1 + j);
              }
              for (var i = 1; i < data.positions.length; i += 3) data.positions[i] *= -1;
              return data;
            });
            if (p) position(cat, MEADOW_BOARD_X + p.anchor[0] * MEADOW_CELL_W, MEADOW_BOARD_Y + p.anchor[1] * MEADOW_CELL_H, 1);else {
              var slot = 730 / tray.length,
                scale = Math.min(.96, slot / (MEADOW_CELL_W * w), 220 / (MEADOW_CELL_H * h));
              position(cat, 105 + slot * (tray.indexOf(cat) + .5) - MEADOW_CELL_W * w * scale / 2, 1301 - MEADOW_CELL_H * h * scale / 2, scale);
            }
          };
          for (var _iterator2 = _createForOfIteratorHelperLoose(cats), _step2; !(_step2 = _iterator2()).done;) {
            _loop();
          }
          var won = session.status === 'won';
          guide.hidden = won;
          title.textContent = won ? '★  通关啦  ★' : '第 01 关  ·  ' + session.filledCells + '/8';
          reset.textContent = won ? '再玩一次' : '重新开始';
          undo.disabled = !session.undoLeft || !session.undoStackDepth;
          undo.style.opacity = undo.disabled ? '.55' : '1';
        }
        layout();
        function point(e) {
          var b = overlay.getBoundingClientRect();
          return {
            x: (e.clientX - b.left) * MEADOW_DESIGN_W / b.width,
            y: (e.clientY - b.top) * MEADOW_DESIGN_H / b.height
          };
        }
        var drag;
        overlay.onpointerdown = function (e) {
          if (drag || e.target !== overlay || !e.isPrimary) return;
          var _point = point(e),
            x = _point.x,
            y = _point.y;
          var cat = cats.find(function (c) {
            return x >= c.x && x < c.x + MEADOW_CELL_W * c.w * c.scale && y >= c.y && y < c.y + MEADOW_CELL_H * c.h * c.scale;
          });
          if (!cat) return;
          overlay.setPointerCapture(e.pointerId);
          drag = {
            cat: cat,
            id: e.pointerId,
            x: x,
            y: y,
            dx: (x - cat.x) / cat.scale,
            dy: (y - cat.y) / cat.scale
          };
        };
        overlay.onpointermove = function (e) {
          if (!drag || drag.id !== e.pointerId) return;
          var _point2 = point(e),
            x = _point2.x,
            y = _point2.y;
          position(drag.cat, x - drag.dx, y - drag.dy, 1, true);
        };
        overlay.onpointercancel = function () {
          drag = undefined;
          layout();
        };
        overlay.onpointerup = function (e) {
          if (!drag || drag.id !== e.pointerId) return;
          var _drag = drag,
            cat = _drag.cat,
            dx = _drag.dx,
            dy = _drag.dy,
            uid = cat.uid,
            _point3 = point(e),
            x = _point3.x,
            y = _point3.y;
          if (Math.hypot(x - drag.x, y - drag.y) < 15) session.rotate(uid);else if (y >= 1160 && y < 1460 && x > 80 && x < 860) session.lift(uid);else {
            var cell = meadowHit(x - dx + MEADOW_CELL_W / 2, y - dy + MEADOW_CELL_H / 2);
            if (cell && session.isPlaced(uid)) session.move(uid, cell);else if (cell) session.place(uid, session.rotationOf(uid), cell);
          }
          drag = undefined;
          layout();
        };
        return function () {
          disposed = true;
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', fit);
          overlay.remove();
          root.destroy();
          meshes.forEach(function (m) {
            return m.destroy();
          });
          paint.destroy();
          scenery.destroy();
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/mock.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './clock.ts'], function (exports) {
  var _createClass, _extends, _asyncToGenerator, _regeneratorRuntime, _createForOfIteratorHelperLoose, cclegacy, REWARDED_SIMULATED_SHOW_MS, realClock;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
      _extends = module.extends;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      REWARDED_SIMULATED_SHOW_MS = module.REWARDED_SIMULATED_SHOW_MS;
    }, function (module) {
      realClock = module.realClock;
    }],
    execute: function () {
      exports('createMockPlatform', createMockPlatform);
      cclegacy._RF.push({}, "c7b9aOlFPFBbpv+6VqZ9uZ0", "mock", undefined);
      var MemoryStorage = exports('MemoryStorage', /*#__PURE__*/function () {
        function MemoryStorage() {
          this.data = new Map();
          /** 测试用：让所有写入抛错，验证降级阶梯（T-SAVE-03）。 */
          this.failWrites = false;
          /** 测试用：接下来 N 次写入失败，之后成功（验证降级阶梯）。 */
          this.failWritesCount = 0;
        }
        var _proto = MemoryStorage.prototype;
        _proto.get = function get(key) {
          var raw = this.data.get(key);
          if (raw === undefined) return null;
          try {
            return JSON.parse(raw);
          } catch (_unused) {
            return null;
          }
        };
        _proto.set = function set(key, value) {
          if (this.failWrites) throw new Error('mock storage write failed');
          if (this.failWritesCount > 0) {
            this.failWritesCount--;
            throw new Error('mock storage write failed');
          }
          this.data.set(key, JSON.stringify(value));
        };
        _proto.remove = function remove(key) {
          this.data["delete"](key);
        };
        _proto.flush = function flush() {
          /* 同步存储，无需 flush */
        };
        _proto.raw = function raw(key) {
          return this.data.get(key);
        };
        return MemoryStorage;
      }());
      var MockAds = exports('MockAds', /*#__PURE__*/function () {
        function MockAds(delayMs) {
          if (delayMs === void 0) {
            delayMs = REWARDED_SIMULATED_SHOW_MS;
          }
          /** 依次消费的脚本；用完后默认返回"看完"。 */
          this.script = [];
          this.errorListeners = [];
          this.sessionSeq = 0;
          this.delayMs = void 0;
          this.delayMs = delayMs;
        }
        var _proto2 = MockAds.prototype;
        _proto2.preload = function preload() {
          /* no-op */
        };
        _proto2.isReady = function isReady() {
          return true;
        };
        _proto2.showRewarded = /*#__PURE__*/function () {
          var _showRewarded = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(slotId) {
            var _this$script$shift, _plan$delayMs, _plan$adSessionId, _plan$completed;
            var plan, delay, adSessionId, _iterator, _step, cb;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  plan = (_this$script$shift = this.script.shift()) != null ? _this$script$shift : {
                    completed: true
                  };
                  delay = (_plan$delayMs = plan.delayMs) != null ? _plan$delayMs : this.delayMs;
                  if (!(delay > 0)) {
                    _context.next = 5;
                    break;
                  }
                  _context.next = 5;
                  return new Promise(function (resolve) {
                    return setTimeout(resolve, delay);
                  });
                case 5:
                  this.sessionSeq++;
                  adSessionId = (_plan$adSessionId = plan.adSessionId) != null ? _plan$adSessionId : "mock-ad-" + slotId + "-" + this.sessionSeq;
                  if (!plan.error) {
                    _context.next = 10;
                    break;
                  }
                  for (_iterator = _createForOfIteratorHelperLoose(this.errorListeners); !(_step = _iterator()).done;) {
                    cb = _step.value;
                    cb(slotId, plan.error);
                  }
                  return _context.abrupt("return", {
                    completed: false,
                    adSessionId: adSessionId,
                    error: plan.error
                  });
                case 10:
                  return _context.abrupt("return", {
                    completed: (_plan$completed = plan.completed) != null ? _plan$completed : true,
                    adSessionId: adSessionId
                  });
                case 11:
                case "end":
                  return _context.stop();
              }
            }, _callee, this);
          }));
          function showRewarded(_x) {
            return _showRewarded.apply(this, arguments);
          }
          return showRewarded;
        }();
        _proto2.showInterstitial = /*#__PURE__*/function () {
          var _showInterstitial = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2() {
            return _regeneratorRuntime().wrap(function _callee2$(_context2) {
              while (1) switch (_context2.prev = _context2.next) {
                case 0:
                  return _context2.abrupt("return", {
                    shown: true
                  });
                case 1:
                case "end":
                  return _context2.stop();
              }
            }, _callee2);
          }));
          function showInterstitial() {
            return _showInterstitial.apply(this, arguments);
          }
          return showInterstitial;
        }();
        _proto2.onError = function onError(cb) {
          this.errorListeners.push(cb);
        };
        return MockAds;
      }());
      var MockPlatform = exports('MockPlatform', /*#__PURE__*/function () {
        function MockPlatform(options) {
          var _options$clock,
            _options$storage,
            _options$ads,
            _options$telemetryEna,
            _this = this;
          if (options === void 0) {
            options = {};
          }
          this.name = 'mock';
          this.clock = void 0;
          this.storage = void 0;
          this.ads = void 0;
          this.telemetry = void 0;
          this.leaderboard = {
            available: false,
            submit: function () {
              var _submit = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
                return _regeneratorRuntime().wrap(function _callee3$(_context3) {
                  while (1) switch (_context3.prev = _context3.next) {
                    case 0:
                      return _context3.abrupt("return", undefined);
                    case 1:
                    case "end":
                      return _context3.stop();
                  }
                }, _callee3);
              }));
              function submit() {
                return _submit.apply(this, arguments);
              }
              return submit;
            }(),
            readOwnBest: function () {
              var _readOwnBest = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
                return _regeneratorRuntime().wrap(function _callee4$(_context4) {
                  while (1) switch (_context4.prev = _context4.next) {
                    case 0:
                      return _context4.abrupt("return", null);
                    case 1:
                    case "end":
                      return _context4.stop();
                  }
                }, _callee4);
              }));
              function readOwnBest() {
                return _readOwnBest.apply(this, arguments);
              }
              return readOwnBest;
            }()
          };
          this.privacy = {
            isSupported: true,
            requireAuthorize: function () {
              var _requireAuthorize = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5() {
                return _regeneratorRuntime().wrap(function _callee5$(_context5) {
                  while (1) switch (_context5.prev = _context5.next) {
                    case 0:
                      return _context5.abrupt("return", true);
                    case 1:
                    case "end":
                      return _context5.stop();
                  }
                }, _callee5);
              }));
              function requireAuthorize() {
                return _requireAuthorize.apply(this, arguments);
              }
              return requireAuthorize;
            }()
          };
          this.lifecycle = null;
          this.info = void 0;
          this.launched = false;
          /** 测试用：记录已上报的事件。 */
          this.trackedEvents = [];
          this.clock = (_options$clock = options.clock) != null ? _options$clock : realClock;
          this.storage = (_options$storage = options.storage) != null ? _options$storage : new MemoryStorage();
          this.ads = (_options$ads = options.ads) != null ? _options$ads : new MockAds();
          this.info = _extends({
            platform: 'mock',
            screenW: 750,
            screenH: 1334,
            pixelRatio: 2,
            safeArea: {
              x: 0,
              y: 0,
              width: 750,
              height: 1334
            }
          }, options.systemInfo);
          var enabled = (_options$telemetryEna = options.telemetryEnabled) != null ? _options$telemetryEna : true;
          this.telemetry = {
            track: function track(event, params) {
              if (enabled) _this.trackedEvents.push({
                event: event,
                params: params
              });
            },
            flush: function flush() {
              return undefined;
            }
          };
        }
        var _proto3 = MockPlatform.prototype;
        _proto3.init = /*#__PURE__*/function () {
          var _init = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee6() {
            return _regeneratorRuntime().wrap(function _callee6$(_context6) {
              while (1) switch (_context6.prev = _context6.next) {
                case 0:
                  this.launched = true;
                case 1:
                case "end":
                  return _context6.stop();
              }
            }, _callee6, this);
          }));
          function init() {
            return _init.apply(this, arguments);
          }
          return init;
        }();
        _proto3.login = /*#__PURE__*/function () {
          var _login = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee7() {
            return _regeneratorRuntime().wrap(function _callee7$(_context7) {
              while (1) switch (_context7.prev = _context7.next) {
                case 0:
                  return _context7.abrupt("return", {
                    ok: true
                  });
                case 1:
                case "end":
                  return _context7.stop();
              }
            }, _callee7);
          }));
          function login() {
            return _login.apply(this, arguments);
          }
          return login;
        }();
        _proto3.getSystemInfo = function getSystemInfo() {
          return this.info;
        };
        _proto3.share = function share() {
          /* 无奖励分享，mock 下 no-op */
        };
        _proto3.onLifecycle = function onLifecycle(cb) {
          this.lifecycle = cb;
        };
        _proto3.vibrate = function vibrate() {
          /* no-op */
        };
        _proto3.saveFile = function saveFile(name, text) {
          var env = globalThis;
          if (!env.document || !env.Blob || !env.URL) {
            return {
              ok: false,
              detail: '当前环境不支持文件导出（请用网页版）'
            };
          }
          var type = name.endsWith('.json') ? 'application/json' : 'text/plain';
          var blob = new env.Blob([text], {
            type: type
          });
          var url = env.URL.createObjectURL(blob);
          var link = env.document.createElement('a');
          link.href = url;
          link.download = name;
          link.click();
          env.setTimeout == null || env.setTimeout(function () {
            var _env$URL;
            return (_env$URL = env.URL) == null ? void 0 : _env$URL.revokeObjectURL(url);
          }, 1000);
          return {
            ok: true,
            detail: name
          };
        }

        /** 测试辅助：模拟切后台/回前台。 */;
        _proto3.emitHide = function emitHide() {
          var _this$lifecycle;
          (_this$lifecycle = this.lifecycle) == null || _this$lifecycle.onHide();
        };
        _proto3.emitShow = function emitShow() {
          var _this$lifecycle2;
          (_this$lifecycle2 = this.lifecycle) == null || _this$lifecycle2.onShow();
        };
        _createClass(MockPlatform, [{
          key: "isLaunched",
          get: function get() {
            return this.launched;
          }
        }]);
        return MockPlatform;
      }());
      function createMockPlatform(options) {
        if (options === void 0) {
          options = {};
        }
        return new MockPlatform(options);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/nodes.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './theme.ts', './style.ts'], function (exports) {
  var _createClass, cclegacy, Node, UITransform, Graphics, Label, Vec2, DESIGN_HEIGHT, UI_COLORS, darken, bottomLeft, colorOf, drawButtonFace;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Label = module.Label;
      Vec2 = module.Vec2;
    }, function (module) {
      DESIGN_HEIGHT = module.DESIGN_HEIGHT;
    }, function (module) {
      UI_COLORS = module.UI_COLORS;
      darken = module.darken;
    }, function (module) {
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
      drawButtonFace = module.drawButtonFace;
      var _setter = {};
      _setter.bottomLeft = module.bottomLeft;
      _setter.colorOf = module.colorOf;
      exports(_setter);
    }],
    execute: function () {
      exports({
        addGraphics: addGraphics,
        makeButton: makeButton,
        makeLabelNode: makeLabelNode,
        newLayer: newLayer,
        setLabel: setLabel
      });
      cclegacy._RF.push({}, "78dafNIsKdLmK9yx935LWB5", "nodes", undefined);

      /** 全屏层节点：anchor (0,0)，local (0,0) 为屏幕左下角。 */
      function newLayer(name, parent, width, height) {
        var node = new Node(name);
        var transform = node.addComponent(UITransform);
        transform.setAnchorPoint(0, 0);
        transform.setContentSize(width, height);
        parent.addChild(node);
        node.setPosition(0, 0);
        return node;
      }
      function addGraphics(node) {
        return node.addComponent(Graphics);
      }
      function applyLabelOptions(label, options) {
        if (options.shadow) {
          label.enableShadow = true;
          label.shadowColor = colorOf(UI_COLORS.overlay, 90);
          label.shadowOffset = new Vec2(0, -3);
          label.shadowBlur = 3;
        }
        if (options.outline) {
          label.enableOutline = true;
          label.outlineColor = colorOf(options.outline.color);
          label.outlineWidth = options.outline.width;
        }
      }
      function makeLabelNode(parent, rect, text, options) {
        var _options$visibleHeigh, _options$bold, _options$fontSize, _options$fontSize2, _options$color;
        if (options === void 0) {
          options = {};
        }
        var visibleHeight = (_options$visibleHeigh = options.visibleHeight) != null ? _options$visibleHeigh : DESIGN_HEIGHT;
        var node = new Node('label');
        var transform = node.addComponent(UITransform);
        transform.setAnchorPoint(0, 0);
        transform.setContentSize(rect.width, rect.height);
        var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        node.setPosition(pos.x, pos.y);
        parent.addChild(node);
        var label = node.addComponent(Label);
        label.string = text;
        label.isBold = (_options$bold = options.bold) != null ? _options$bold : false;
        label.fontSize = (_options$fontSize = options.fontSize) != null ? _options$fontSize : 28;
        label.lineHeight = ((_options$fontSize2 = options.fontSize) != null ? _options$fontSize2 : 28) + 6;
        label.color = colorOf((_options$color = options.color) != null ? _options$color : UI_COLORS.white);
        label.overflow = Label.Overflow.CLAMP;
        label.horizontalAlign = options.align === 'left' ? Label.HorizontalAlign.LEFT : options.align === 'right' ? Label.HorizontalAlign.RIGHT : Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        applyLabelOptions(label, options);
        return label;
      }
      function setLabel(label, rect, text, visibleHeight) {
        var transform = label.node.getComponent(UITransform);
        if (transform) transform.setContentSize(rect.width, rect.height);
        var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        label.node.setPosition(pos.x, pos.y);
        label.string = text;
      }

      /** Label 复用池：避免每帧创建/销毁节点。 */
      var LabelPool = exports('LabelPool', /*#__PURE__*/function () {
        function LabelPool(parent, visibleHeight) {
          if (visibleHeight === void 0) {
            visibleHeight = DESIGN_HEIGHT;
          }
          this.labels = [];
          this.parent = void 0;
          this.visibleHeight = void 0;
          this.parent = parent;
          this.visibleHeight = visibleHeight;
        }
        var _proto = LabelPool.prototype;
        _proto.at = function at(index) {
          while (this.labels.length <= index) {
            var label = makeLabelNode(this.parent, {
              x: 0,
              y: 0,
              width: 10,
              height: 10
            }, '', {
              visibleHeight: this.visibleHeight
            });
            this.labels.push(label);
          }
          return this.labels[index];
        };
        _proto.place = function place(index, rect, text, options) {
          var _options$bold2, _options$fontSize3;
          if (options === void 0) {
            options = {};
          }
          var label = this.at(index);
          label.node.active = true;
          setLabel(label, rect, text, this.visibleHeight);
          label.isBold = (_options$bold2 = options.bold) != null ? _options$bold2 : false;
          label.fontSize = (_options$fontSize3 = options.fontSize) != null ? _options$fontSize3 : label.fontSize;
          label.lineHeight = label.fontSize + 6;
          if (options.color) label.color = colorOf(options.color);
          if (options.align) {
            label.horizontalAlign = options.align === 'left' ? Label.HorizontalAlign.LEFT : options.align === 'right' ? Label.HorizontalAlign.RIGHT : Label.HorizontalAlign.CENTER;
          }
          // 阴影/描边是构造期属性，这里按需开关，避免残留上一个标题的样式
          var hasShadow = options.shadow === true;
          if (label.enableShadow !== hasShadow) label.enableShadow = hasShadow;
          if (hasShadow) {
            label.shadowColor = colorOf(UI_COLORS.overlay, 90);
            label.shadowOffset = new Vec2(0, -3);
            label.shadowBlur = 3;
          }
          if (options.outline) {
            label.enableOutline = true;
            label.outlineColor = colorOf(options.outline.color);
            label.outlineWidth = options.outline.width;
          } else if (label.enableOutline) {
            label.enableOutline = false;
          }
        };
        _proto.hideFrom = function hideFrom(index) {
          for (var i = index; i < this.labels.length; i++) this.labels[i].node.active = false;
        };
        _createClass(LabelPool, [{
          key: "size",
          get: function get() {
            return this.labels.length;
          }
        }]);
        return LabelPool;
      }());
      function makeButton(parent, rect, text, visibleHeight, onClick, options) {
        var _options$fill, _options$lip, _options$radius, _options$pressOffset, _options$fontSize4, _options$textColor;
        if (options === void 0) {
          options = {};
        }
        var node = new Node('button');
        var transform = node.addComponent(UITransform);
        transform.setAnchorPoint(0, 0);
        transform.setContentSize(rect.width, rect.height);
        var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        node.setPosition(pos.x, pos.y);
        parent.addChild(node);
        var graphics = node.addComponent(Graphics);
        var fill = (_options$fill = options.fill) != null ? _options$fill : '#3d5a6c';
        var lip = (_options$lip = options.lip) != null ? _options$lip : darken(fill, 0.22);
        var radius = (_options$radius = options.radius) != null ? _options$radius : 20;
        var pressOffset = (_options$pressOffset = options.pressOffset) != null ? _options$pressOffset : 2;
        var label = makeLabelNode(parent, rect, text, {
          fontSize: (_options$fontSize4 = options.fontSize) != null ? _options$fontSize4 : 30,
          bold: true,
          visibleHeight: visibleHeight,
          color: (_options$textColor = options.textColor) != null ? _options$textColor : UI_COLORS.white
        });
        var labelPos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        var redraw = function redraw(pressed) {
          drawButtonFace(graphics, rect.width, rect.height, {
            fill: fill,
            lip: lip,
            radius: radius,
            pressed: pressed,
            outline: options.outline
          });
          label.node.setPosition(labelPos.x, labelPos.y - (pressed ? pressOffset : 0));
        };
        redraw(false);
        node.on(Node.EventType.TOUCH_START, function () {
          return redraw(true);
        }, node);
        node.on(Node.EventType.TOUCH_CANCEL, function () {
          return redraw(false);
        }, node);
        node.on(Node.EventType.TOUCH_END, function () {
          redraw(false);
          onClick();
        }, node);
        return {
          node: node,
          label: label,
          rect: rect
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/PauseScreen.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts'], function (exports) {
  var _extends, cclegacy, resultRect, centerButton;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      resultRect = module.resultRect;
      centerButton = module.centerButton;
    }],
    execute: function () {
      exports('renderPaused', renderPaused);
      cclegacy._RF.push({}, "fe8ebXT4QNBZ7EoCEgwzC+Y", "PauseScreen", undefined);
      function renderPaused(ui, data) {
        var panel = _extends({}, resultRect(data.layout), {
          y: 250,
          height: 570
        });
        ui.panel(panel, data);
        ui.labels.place(0, {
          x: panel.x,
          y: panel.y + 40,
          width: panel.width,
          height: 78
        }, data.textOf('pause.title'), {
          fontSize: 50,
          color: data.palette.text,
          shadow: data.palette.isDark,
          visibleHeight: ui.visibleHeight
        });
        ui.button(centerButton(panel, 420, 88, 176), data.textOf('pause.resume'), ui.callbacks.onResume, data, 'primary', 32);
        ui.button(centerButton(panel, 420, 88, 284), data.textOf('pause.restart'), ui.callbacks.onRestart, data, 'secondary', 28);
        ui.button(centerButton(panel, 420, 88, 392), data.textOf('pause.quit'), ui.callbacks.onHome, data, 'ghost', 26);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/platform.ts", ['cc'], function () {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "a7bcaNV6CVJoYs/XnHRymih", "platform", undefined);
      /**
       * 平台接口（§15.1）。app 只依赖此接口，ui 不直接调平台 SDK。
       */
      /** 「导出文件」结果：Web 下载 / 微信写用户目录，detail 给 UI 提示用。 */
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ResultScreen.ts", ['cc', './layout.ts', './animalArt.ts'], function (exports) {
  var cclegacy, resultRect, centerButton, animalArtFrame;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      resultRect = module.resultRect;
      centerButton = module.centerButton;
    }, function (module) {
      animalArtFrame = module.animalArtFrame;
    }],
    execute: function () {
      exports('renderResult', renderResult);
      cclegacy._RF.push({}, "fca39uuzqNGzJgygyEZ7bB+", "ResultScreen", undefined);
      function renderResult(ui, data) {
        var panel = resultRect(data.layout);
        ui.panel(panel, data);
        var result = data.result;
        var t = data.textOf;
        if (!result) {
          ui.button(centerButton(panel, 400, 88, panel.height / 2), t('common.close'), ui.callbacks.onHome, data, 'secondary');
          return;
        }
        var won = result.outcome === 'won';
        var friends = animalArtFrame('friends');
        if (won && friends) ui.picture('cheer', centerButton(panel, 400, 200, -180), friends);
        ui.labels.place(0, {
          x: panel.x,
          y: panel.y + 30,
          width: panel.width,
          height: 74
        }, won ? t('result.winTitle') : t('result.loseTitle'), {
          fontSize: 52,
          bold: true,
          color: data.palette.text,
          shadow: data.palette.isDark,
          visibleHeight: ui.visibleHeight
        });
        if (won) {
          ui.drawStars({
            x: panel.x,
            y: panel.y + 112,
            width: panel.width,
            height: 92
          }, result.stars, 30, 78, data);
        }
        var pill = {
          x: panel.x + 120,
          y: panel.y + 220,
          width: panel.width - 240,
          height: 62
        };
        ui.card(pill, data, 33);
        ui.labels.place(2, pill, t('result.leaves') + " +" + result.leaves + "    " + t('hud.leaves') + " " + data.leaves, {
          fontSize: 28,
          color: data.palette.text,
          visibleHeight: ui.visibleHeight
        });
        var offset = 306;
        var step = 92;
        if (data.canDoubleAd) {
          ui.button(centerButton(panel, 460, 80, offset), t('result.double'), ui.callbacks.onDoubleAd, data, 'secondary', 26);
          offset += step;
        } else if (result.doubled) {
          ui.labels.place(3, {
            x: panel.x,
            y: panel.y + offset,
            width: panel.width,
            height: 56
          }, t('result.doubled'), {
            fontSize: 26,
            color: data.palette.success,
            visibleHeight: ui.visibleHeight
          });
          offset += 64;
        }
        if (won) {
          ui.button(centerButton(panel, 460, 80, offset), t('result.next'), ui.callbacks.onNextLevel, data, 'primary', 32);
          offset += step;
        }
        ui.button(centerButton(panel, 460, 80, offset), t('result.replay'), ui.callbacks.onReplay, data, 'secondary', 30);
        offset += step;
        ui.button(centerButton(panel, 460, 80, offset), t('result.home'), ui.callbacks.onHome, data, 'ghost', 30);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/rotateQueue.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts'], function (exports) {
  var _createClass, cclegacy, ROTATE_QUEUE_MAX;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      ROTATE_QUEUE_MAX = module.ROTATE_QUEUE_MAX;
    }],
    execute: function () {
      cclegacy._RF.push({}, "19cf8jNWRdJfqBeg6TBUXft", "rotateQueue", undefined);
      var RotateQueue = exports('RotateQueue', /*#__PURE__*/function () {
        function RotateQueue() {
          this.pending = 0;
          this.animating = false;
        }
        var _proto = RotateQueue.prototype;
        /** 玩家点击旋转。animating 表示当前有补间在进行。 */
        _proto.request = function request(animating) {
          this.animating = animating;
          if (!animating) {
            this.animating = true;
            return {
              accepted: true,
              deny: false
            };
          }
          if (this.pending >= ROTATE_QUEUE_MAX) return {
            accepted: false,
            deny: true
          };
          this.pending++;
          return {
            accepted: true,
            deny: false
          };
        }

        /** 当前补间结束时调用，返回是否还有一次待执行的旋转。 */;
        _proto.finish = function finish() {
          if (this.pending > 0) {
            this.pending--;
            return true;
          }
          this.animating = false;
          return false;
        };
        _proto.reset = function reset() {
          this.pending = 0;
          this.animating = false;
        };
        _createClass(RotateQueue, [{
          key: "size",
          get: function get() {
            return this.pending;
          }
        }, {
          key: "running",
          get: function get() {
            return this.animating;
          }
        }]);
        return RotateQueue;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/save.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts'], function (exports) {
  var _extends, cclegacy, SAVE_KEY, SAVE_BACKUP_KEY, TELEMETRY_KEY, GUIDE_FLAGS_KEY;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      SAVE_KEY = module.SAVE_KEY;
      SAVE_BACKUP_KEY = module.SAVE_BACKUP_KEY;
      TELEMETRY_KEY = module.TELEMETRY_KEY;
      GUIDE_FLAGS_KEY = module.GUIDE_FLAGS_KEY;
    }],
    execute: function () {
      exports({
        defaultDaily: defaultDaily,
        defaultSave: defaultSave,
        hydrateSave: hydrateSave,
        loadSave: loadSave,
        localDateKey: localDateKey,
        resetSave: resetSave,
        writeSave: writeSave
      });
      cclegacy._RF.push({}, "2cd60gAL4dMcZdcATwL2ymj", "save", undefined);
      function defaultDaily(date) {
        return {
          date: date,
          loginBonus: false,
          adCounts: {},
          adTotal: 0,
          adCooldownAt: {},
          adFailCounts: {},
          replayRewarded: []
        };
      }
      function localDateKey(now) {
        var d = new Date(now);
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return y + "-" + m + "-" + day;
      }
      function defaultSave(now) {
        return {
          version: 1,
          progress: {},
          history: {
            highestLevelId: 'L001'
          },
          stamina: {
            current: 5,
            lastRecoverAt: now
          },
          daily: defaultDaily(localDateKey(now)),
          wallet: {
            leaves: 0
          },
          unlocked: {
            skins: ['SK1'],
            gallery: [],
            accessories: []
          },
          equipped: {
            skinId: 'SK1'
          },
          guide: {
            done: []
          },
          settings: {
            music: true,
            sfx: true,
            haptics: true,
            freeJump: false,
            lang: 'zh-CN'
          },
          stats: {
            totalClears: 0,
            totalStars: 0,
            playMs: 0
          }
        };
      }
      var isObject = function isObject(v) {
        return typeof v === 'object' && v !== null && !Array.isArray(v);
      };
      var num = function num(v, fallback) {
        if (fallback === void 0) {
          fallback = 0;
        }
        return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
      };
      var bool = function bool(v, fallback) {
        if (fallback === void 0) {
          fallback = true;
        }
        return typeof v === 'boolean' ? v : fallback;
      };
      var strArray = function strArray(v) {
        return Array.isArray(v) ? v.filter(function (x) {
          return typeof x === 'string';
        }) : [];
      };
      var numRecord = function numRecord(v) {
        var out = {};
        if (isObject(v)) {
          for (var _i = 0, _Object$entries = Object.entries(v); _i < _Object$entries.length; _i++) {
            var _Object$entries$_i = _Object$entries[_i],
              k = _Object$entries$_i[0],
              value = _Object$entries$_i[1];
            if (typeof value === 'number' && Number.isFinite(value)) out[k] = value;
          }
        }
        return out;
      };

      /** 用默认值补全缺失字段（升级/损坏容错），不覆盖已有有效值。 */
      function hydrateSave(raw, now) {
        var base = defaultSave(now);
        if (!isObject(raw)) return base;
        var progress = {};
        if (isObject(raw.progress)) {
          for (var _i2 = 0, _Object$entries2 = Object.entries(raw.progress); _i2 < _Object$entries2.length; _i2++) {
            var _Object$entries2$_i = _Object$entries2[_i2],
              levelId = _Object$entries2$_i[0],
              entry = _Object$entries2$_i[1];
            if (!isObject(entry)) continue;
            var stars = Math.max(0, Math.min(3, Math.round(num(entry.stars))));
            progress[levelId] = {
              stars: stars,
              bestMs: num(entry.bestMs),
              cleared: entry.cleared === true
            };
          }
        }
        var dailyRaw = isObject(raw.daily) ? raw.daily : {};
        var historyRaw = isObject(raw.history) ? raw.history : {};
        var unlockedRaw = isObject(raw.unlocked) ? raw.unlocked : {};
        var equippedRaw = isObject(raw.equipped) ? raw.equipped : {};
        var guideRaw = isObject(raw.guide) ? raw.guide : {};
        var settingsRaw = isObject(raw.settings) ? raw.settings : {};
        var statsRaw = isObject(raw.stats) ? raw.stats : {};
        var staminaRaw = isObject(raw.stamina) ? raw.stamina : {};
        var walletRaw = isObject(raw.wallet) ? raw.wallet : {};
        return {
          version: 1,
          progress: progress,
          history: {
            highestLevelId: typeof historyRaw.highestLevelId === 'string' ? historyRaw.highestLevelId : base.history.highestLevelId
          },
          stamina: {
            current: Math.max(0, Math.min(5, Math.round(num(staminaRaw.current, base.stamina.current)))),
            lastRecoverAt: num(staminaRaw.lastRecoverAt, now)
          },
          daily: {
            date: typeof dailyRaw.date === 'string' ? dailyRaw.date : base.daily.date,
            loginBonus: bool(dailyRaw.loginBonus, false),
            adCounts: numRecord(dailyRaw.adCounts),
            adTotal: num(dailyRaw.adTotal),
            adCooldownAt: numRecord(dailyRaw.adCooldownAt),
            adFailCounts: numRecord(dailyRaw.adFailCounts),
            galleryTouchDate: typeof dailyRaw.galleryTouchDate === 'string' ? dailyRaw.galleryTouchDate : undefined,
            replayRewarded: strArray(dailyRaw.replayRewarded)
          },
          wallet: {
            leaves: Math.max(0, num(walletRaw.leaves))
          },
          unlocked: {
            skins: strArray(unlockedRaw.skins).length > 0 ? strArray(unlockedRaw.skins) : ['SK1'],
            gallery: strArray(unlockedRaw.gallery),
            accessories: strArray(unlockedRaw.accessories)
          },
          equipped: {
            skinId: typeof equippedRaw.skinId === 'string' ? equippedRaw.skinId : 'SK1'
          },
          guide: {
            done: strArray(guideRaw.done)
          },
          settings: {
            music: bool(settingsRaw.music),
            sfx: bool(settingsRaw.sfx),
            haptics: bool(settingsRaw.haptics),
            freeJump: bool(settingsRaw.freeJump, false),
            lang: 'zh-CN'
          },
          stats: {
            totalClears: Math.max(0, Math.round(num(statsRaw.totalClears))),
            totalStars: Math.max(0, Math.round(num(statsRaw.totalStars))),
            playMs: Math.max(0, num(statsRaw.playMs))
          }
        };
      }

      // save_backup 留给版本迁移失败时的原始数据，正常写档不可覆盖它。
      var LAST_GOOD_KEY = SAVE_KEY + "_last_good";
      function readWithRetry(storage, key) {
        try {
          return storage.get(key);
        } catch (_unused) {
          return storage.get(key);
        }
      }
      function snapshot(storage, now) {
        var raw = readWithRetry(storage, LAST_GOOD_KEY);
        if (!isObject(raw) || raw.version !== 1 || !isObject(raw.progress) || !isObject(raw.stamina) || !isObject(raw.wallet)) {
          return null;
        }
        return hydrateSave(raw, now);
      }

      /** 无法确认主档内容时，即使能从快照进入游戏也必须保留原档。 */
      function loadSave(storage, now) {
        var raw;
        try {
          raw = readWithRetry(storage, SAVE_KEY);
        } catch (_unused2) {
          try {
            var _snapshot;
            return {
              save: (_snapshot = snapshot(storage, now)) != null ? _snapshot : defaultSave(now),
              status: 'read-failed'
            };
          } catch (_unused3) {
            return {
              save: defaultSave(now),
              status: 'read-failed'
            };
          }
        }
        var version = isObject(raw) ? raw.version : undefined;
        if (version === 1 && isObject(raw) && isObject(raw.progress) && isObject(raw.stamina)) {
          return {
            save: hydrateSave(raw, now),
            status: 'loaded'
          };
        }
        try {
          if (typeof version !== 'number' || version === 1) {
            var recovered = snapshot(storage, now);
            if (recovered) return {
              save: recovered,
              status: 'recovered'
            };
            if (raw == null) return {
              save: defaultSave(now),
              status: 'default'
            };
            if (version === 1) return {
              save: hydrateSave(raw, now),
              status: 'loaded'
            };
          }
          storage.set(SAVE_BACKUP_KEY, raw);
          storage.flush();
          return {
            save: defaultSave(now),
            status: 'reset-unknown-version'
          };
        } catch (_unused4) {
          // 快照不可读或未知版本无法备份时，不能拿默认档覆盖现有数据。
          return {
            save: defaultSave(now),
            status: 'read-failed'
          };
        }
      }
      /**
       * 写档失败降级阶梯（§12.4）：
       * ① 去掉 stats ② 去掉 daily ③ 只写 progress + stamina ④ 标记失败。
       */
      function writeSave(storage, save) {
        var attempts = [{
          degrade: 'none',
          payload: save
        }, {
          degrade: 'stats',
          payload: _extends({}, save, {
            stats: {
              totalClears: 0,
              totalStars: 0,
              playMs: 0
            }
          })
        }, {
          degrade: 'daily',
          payload: _extends({}, save, {
            stats: {
              totalClears: 0,
              totalStars: 0,
              playMs: 0
            },
            daily: defaultDaily(save.daily.date)
          })
        }, {
          degrade: 'minimal',
          payload: {
            version: 1,
            progress: save.progress,
            stamina: save.stamina,
            history: save.history
          }
        }];
        for (var _i3 = 0, _attempts = attempts; _i3 < _attempts.length; _i3++) {
          var attempt = _attempts[_i3];
          try {
            storage.set(SAVE_KEY, attempt.payload);
            storage.flush();
          } catch (_unused5) {
            continue;
          }
          if (attempt.degrade === 'none') {
            try {
              storage.set(LAST_GOOD_KEY, save);
              storage.flush();
            } catch (_unused6) {
              // 主档已经成功，快照写失败不能触发主档降级。
              return {
                ok: true,
                degrade: 'none',
                snapshotPending: true
              };
            }
          }
          return {
            ok: true,
            degrade: attempt.degrade
          };
        }
        return {
          ok: false,
          degrade: 'failed'
        };
      }

      /** 清进度：删除 §11.6 全部 key（仅本地）。 */
      function resetSave(storage) {
        for (var _i4 = 0, _arr = [LAST_GOOD_KEY, SAVE_KEY, SAVE_BACKUP_KEY, TELEMETRY_KEY, GUIDE_FLAGS_KEY]; _i4 < _arr.length; _i4++) {
          var key = _arr[_i4];
          try {
            storage.remove(key);
          } catch (_unused7) {
            /* 忽略 */
          }
        }
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ScreenPainter.ts", ['cc', './nodes.ts', './style.ts', './animalArt.ts', './theme.ts'], function (exports) {
  var cclegacy, Node, UITransform, Sprite, newLayer, addGraphics, makeButton, drawPanel, fillGradient, strokeRound, fillRound, bottomLeft, colorOf, drawStar, artMetaOf, animalArtFrame, withAlpha, mix;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      UITransform = module.UITransform;
      Sprite = module.Sprite;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      makeButton = module.makeButton;
    }, function (module) {
      drawPanel = module.drawPanel;
      fillGradient = module.fillGradient;
      strokeRound = module.strokeRound;
      fillRound = module.fillRound;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
      drawStar = module.drawStar;
    }, function (module) {
      artMetaOf = module.artMetaOf;
      animalArtFrame = module.animalArtFrame;
    }, function (module) {
      withAlpha = module.withAlpha;
      mix = module.mix;
    }],
    execute: function () {
      cclegacy._RF.push({}, "49cafb5dY1EK7r+bNewTFtc", "ScreenPainter", undefined);
      var ScreenPainter = exports('ScreenPainter', /*#__PURE__*/function () {
        function ScreenPainter(content, graphics, labels, visibleWidth, visibleHeight, callbacks) {
          this.content = void 0;
          this.graphics = void 0;
          this.labels = void 0;
          this.visibleWidth = void 0;
          this.visibleHeight = void 0;
          this.callbacks = void 0;
          this.decor = null;
          this.content = content;
          this.graphics = graphics;
          this.labels = labels;
          this.visibleWidth = visibleWidth;
          this.visibleHeight = visibleHeight;
          this.callbacks = callbacks;
        }
        var _proto = ScreenPainter.prototype;
        _proto.clear = function clear() {
          this.graphics.clear();
          this.content.destroyAllChildren();
          this.decor = null;
          this.labels.hideFrom(0);
        };
        _proto.panel = function panel(rect, data) {
          drawPanel(this.graphics, rect, this.visibleHeight, {
            radius: 32,
            top: data.palette.panelTop,
            bottom: data.palette.panelBottom,
            shadow: data.palette.shadow,
            shadowAlpha: 0.15,
            shadowOffset: 10,
            border: data.palette.border,
            highlight: data.palette.highlight
          });
        };
        _proto.card = function card(rect, data, radius) {
          if (radius === void 0) {
            radius = 22;
          }
          fillGradient(this.graphics, rect, this.visibleHeight, radius, data.palette.cardTop, data.palette.cardBottom);
          strokeRound(this.graphics, rect, this.visibleHeight, data.palette.border, 120, radius, 1, 0.5);
        };
        _proto.well = function well(rect, data, radius) {
          if (radius === void 0) {
            radius = 18;
          }
          fillRound(this.graphics, rect, this.visibleHeight, data.palette.well, 255, radius);
          strokeRound(this.graphics, rect, this.visibleHeight, withAlpha('#000000', 0.16), 255, radius, 1.5, 1);
        };
        _proto.chip = function chip(rect, fill, radius, alpha) {
          if (radius === void 0) {
            radius = 14;
          }
          if (alpha === void 0) {
            alpha = 255;
          }
          fillRound(this.graphics, rect, this.visibleHeight, fill, alpha, radius);
        };
        _proto.divider = function divider(rect, data) {
          var pos = bottomLeft(rect.x, rect.y, rect.height, this.visibleHeight);
          this.graphics.strokeColor = colorOf(withAlpha(data.palette.text, 0.12));
          this.graphics.lineWidth = 1;
          this.graphics.moveTo(pos.x, pos.y);
          this.graphics.lineTo(pos.x + rect.width, pos.y);
          this.graphics.stroke();
        }

        /**
         * 装饰层：画在按钮之上（content 内后创建的子节点），用于矢量星星等
         * 需要压住按钮又跟随入场动画的元素。
         */;
        _proto.decorGraphics = function decorGraphics() {
          if (!this.decor) {
            var node = newLayer('ScreenDecor', this.content, this.visibleWidth, this.visibleHeight);
            this.decor = addGraphics(node);
          }
          return this.decor;
        };
        _proto.drawStars = function drawStars(rect, stars, radius, spacing, data) {
          var g = this.decorGraphics();
          var cy = this.visibleHeight - (rect.y + rect.height / 2);
          var cx = rect.x + rect.width / 2;
          var count = 3;
          for (var i = 0; i < count; i++) {
            var filled = i < stars;
            drawStar(g, cx + (i - (count - 1) / 2) * spacing, cy, radius, filled, filled ? '#f4ac3e' : withAlpha(data.palette.muted, 0.55), Math.max(1.5, radius * 0.16));
          }
        };
        _proto.button = function button(rect, text, callback, data, variant, fontSize, outline) {
          if (variant === void 0) {
            variant = 'secondary';
          }
          if (fontSize === void 0) {
            fontSize = 30;
          }
          var p = data.palette;
          var style = variant === 'primary' ? {
            fill: p.primary,
            lip: p.primaryLip,
            textColor: p.primaryText
          } : variant === 'danger' ? {
            fill: p.danger,
            lip: mix(p.danger, '#000000', 0.22),
            textColor: p.dangerText
          } : variant === 'ghost' ? {
            fill: mix(p.panelBottom, p.isDark ? '#000000' : '#ffffff', 0.12),
            lip: mix(p.panelBottom, '#000000', p.isDark ? 0.24 : 0.08),
            textColor: p.text
          } : {
            fill: p.secondary,
            lip: p.secondaryLip,
            textColor: p.secondaryText
          };
          makeButton(this.content, rect, text, this.visibleHeight, callback, {
            fill: style.fill,
            lip: style.lip,
            textColor: style.textColor,
            fontSize: fontSize,
            radius: Math.min(rect.height * 0.4, 44),
            outline: outline
          });
        }

        /** 图鉴格子里的动物贴图；没有美术时返回 false，调用方回退 emoji。 */;
        _proto.drawAnimalArt = function drawAnimalArt(rect, animalId) {
          var meta = artMetaOf(animalId);
          var frame = meta ? animalArtFrame(animalId) : null;
          if (!meta || !frame) return false;
          var cellSize = Math.min((rect.width - 8) / meta.cols, (rect.height - 8) / meta.rows);
          var width = cellSize * meta.cols;
          var height = cellSize * meta.rows;
          this.picture(animalId, {
            x: rect.x + (rect.width - width) / 2,
            y: rect.y + (rect.height - height) / 2,
            width: width,
            height: height
          }, frame);
          return true;
        };
        _proto.picture = function picture(id, rect, frame) {
          var width = rect.width,
            height = rect.height;
          var node = new Node(id);
          var transform = node.addComponent(UITransform);
          transform.setAnchorPoint(0.5, 0.5);
          transform.setContentSize(width, height);
          node.setPosition(rect.x + rect.width / 2, this.visibleHeight - (rect.y + rect.height / 2));
          this.content.addChild(node);
          var sprite = node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.trim = false;
          sprite.spriteFrame = frame;
        };
        return ScreenPainter;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ScreenView.ts", ['cc', './layout.ts', './nodes.ts', './style.ts', './ScreenPainter.ts', './HomeScreen.ts', './LevelSelectScreen.ts', './ResultScreen.ts', './PauseScreen.ts', './GalleryScreen.ts', './SkinShopScreen.ts', './SettingsScreen.ts'], function (exports) {
  var cclegacy, UIOpacity, fullRect, newLayer, addGraphics, LabelPool, fillRound, drawPanel, drawShadow, strokeRound, ScreenPainter, patchStaminaAdHint, renderHome, renderLevelSelect, renderResult, renderPaused, renderGallery, renderSkins, renderSettings;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      UIOpacity = module.UIOpacity;
    }, function (module) {
      fullRect = module.fullRect;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      drawPanel = module.drawPanel;
      drawShadow = module.drawShadow;
      strokeRound = module.strokeRound;
    }, function (module) {
      ScreenPainter = module.ScreenPainter;
    }, function (module) {
      patchStaminaAdHint = module.patchStaminaAdHint;
      renderHome = module.renderHome;
    }, function (module) {
      renderLevelSelect = module.renderLevelSelect;
    }, function (module) {
      renderResult = module.renderResult;
    }, function (module) {
      renderPaused = module.renderPaused;
    }, function (module) {
      renderGallery = module.renderGallery;
    }, function (module) {
      renderSkins = module.renderSkins;
    }, function (module) {
      renderSettings = module.renderSettings;
    }],
    execute: function () {
      cclegacy._RF.push({}, "edb04micpxBy7+4+kgnYAG3", "ScreenView", undefined);

      /** 首页体力广告入口：可见 / 可点 / 主文案 / 副文案（广告不可用时说明恢复时间）。 */

      var ENTER_MS = 220;
      var ENTER_RISE = 18;
      var ScreenView = exports('ScreenView', /*#__PURE__*/function () {
        function ScreenView(parent, visibleWidth, visibleHeight, callbacks) {
          this.root = void 0;
          this.content = void 0;
          this.topGraphics = void 0;
          this.topLabels = void 0;
          this.ui = void 0;
          this.fade = void 0;
          this.visibleHeight = void 0;
          this.signature = '';
          this.confirmReset = false;
          this.data = null;
          this.entering = false;
          this.enterElapsed = 0;
          this.lastScreen = null;
          /** 上一次渲染的体力广告副文案：倒计时每秒变化，原地改 Label，不重建整屏按钮。 */
          this.staminaAdHint = '';
          this.visibleHeight = visibleHeight;
          this.root = newLayer('ScreenLayer', parent, visibleWidth, visibleHeight);
          var graphics = addGraphics(this.root);
          var labels = new LabelPool(this.root, visibleHeight);
          this.content = newLayer('ScreenContent', this.root, visibleWidth, visibleHeight);
          this.ui = new ScreenPainter(this.content, graphics, labels, visibleWidth, visibleHeight, callbacks);
          this.fade = this.content.addComponent(UIOpacity);
          this.fade.opacity = 255;
          var top = newLayer('ScreenTop', this.root, visibleWidth, visibleHeight);
          this.topGraphics = addGraphics(top);
          this.topLabels = new LabelPool(top, visibleHeight);
        }
        var _proto = ScreenView.prototype;
        _proto.invalidateArt = function invalidateArt() {
          this.signature = '';
        };
        _proto.render = function render(data) {
          var _data$currentLevelId, _data$toast;
          this.data = data;
          var signature = [data.screen, data.stamina, data.leaves, data.totalStars, (_data$currentLevelId = data.currentLevelId) != null ? _data$currentLevelId : '', data.result ? "" + resultKey(data.result) : '', data.staminaAd.visible ? '1' : '0', data.staminaAd.enabled ? '1' : '0', data.staminaAd.label, data.canDoubleAd ? '1' : '0', (_data$toast = data.toast) != null ? _data$toast : '', data.adsBusy ? '1' : '0', data.equippedSkinId, data.settings.music ? 'm1' : 'm0', data.settings.sfx ? 's1' : 's0', data.settings.haptics ? 'h1' : 'h0', data.settings.freeJump ? 'f1' : 'f0', this.confirmReset ? 'c1' : 'c0', data.collected.length].join('|');
          if (signature === this.signature) {
            if (data.staminaAd.hint !== this.staminaAdHint) {
              this.staminaAdHint = data.staminaAd.hint;
              patchStaminaAdHint(this.ui, data);
            }
            return;
          }
          this.signature = signature;
          this.rebuild(data);
        }

        /** 由 GameEntry.update 驱动：结算/菜单弹层的入场淡入 + 上浮（约 220ms）。 */;
        _proto.tick = function tick(dtSeconds) {
          if (!this.entering) return;
          this.enterElapsed += dtSeconds * 1000;
          var t = Math.min(1, this.enterElapsed / ENTER_MS);
          var eased = 1 - (1 - t) * (1 - t) * (1 - t);
          this.fade.opacity = Math.round(255 * eased);
          this.content.setPosition(0, -ENTER_RISE * (1 - eased));
          if (t >= 1) {
            this.entering = false;
            this.fade.opacity = 255;
            this.content.setPosition(0, 0);
          }
        };
        _proto.rebuild = function rebuild(data) {
          var _this = this;
          this.ui.clear();
          this.topGraphics.clear();
          this.topLabels.hideFrom(0);
          this.staminaAdHint = data.staminaAd.hint;
          this.entering = false;
          this.fade.opacity = 255;
          this.content.setPosition(0, 0);
          if (data.screen === 'Playing') {
            this.lastScreen = 'Playing';
            if (data.toast) this.toast(data);
            if (data.adsBusy) this.renderAdsBusy(data);
            return;
          }

          // 只有「压在玩法画面上的弹层」才加遮罩；Home/选关/图鉴/皮肤是整屏页面，不压暗自己
          if (data.screen === 'Result' || data.screen === 'Paused' || data.screen === 'Settings') {
            fillRound(this.ui.graphics, fullRect(data.layout), this.visibleHeight, data.palette.overlay, 255, 0);
          }
          switch (data.screen) {
            case 'Home':
              renderHome(this.ui, data);
              break;
            case 'LevelSelect':
              renderLevelSelect(this.ui, data);
              break;
            case 'Result':
              renderResult(this.ui, data);
              break;
            case 'Paused':
              renderPaused(this.ui, data);
              break;
            case 'Gallery':
              renderGallery(this.ui, data);
              break;
            case 'SkinShop':
              renderSkins(this.ui, data);
              break;
            case 'Settings':
              renderSettings(this.ui, data, this.confirmReset, function () {
                return _this.requestReset();
              });
              break;
          }
          if (data.adsBusy) this.renderAdsBusy(data);
          if (data.toast) this.toast(data);

          // 入场：淡入 + 轻微上浮（只在切换界面时播，不因为 toast/数值刷新而重播）
          if (this.lastScreen !== data.screen) {
            this.entering = true;
            this.enterElapsed = 0;
            this.fade.opacity = 0;
            this.content.setPosition(0, -ENTER_RISE);
          }
          this.lastScreen = data.screen;
        };
        _proto.requestReset = function requestReset() {
          if (this.confirmReset) {
            this.confirmReset = false;
            this.ui.callbacks.onResetProgress();
          } else {
            this.confirmReset = true;
            this.signature = '';
            if (this.data) this.render(this.data);
          }
        };
        _proto.renderAdsBusy = function renderAdsBusy(data) {
          fillRound(this.topGraphics, fullRect(data.layout), this.visibleHeight, data.palette.overlay, 240, 0);
          var card = {
            x: 115,
            y: this.visibleHeight / 2 - 90,
            width: 520,
            height: 180
          };
          drawPanel(this.topGraphics, card, this.visibleHeight, {
            radius: 28,
            top: data.palette.panelTop,
            bottom: data.palette.panelBottom,
            shadow: data.palette.shadow,
            border: data.palette.border,
            highlight: data.palette.highlight
          });
          this.topLabels.place(0, {
            x: card.x,
            y: card.y + 30,
            width: card.width,
            height: 120
          }, data.textOf('ad.playing'), {
            fontSize: 32,
            color: data.palette.text,
            visibleHeight: this.visibleHeight
          });
        };
        _proto.toast = function toast(data) {
          var _data$toast2;
          var rect = {
            x: data.layout.offsetX + 75,
            y: 158,
            width: 600,
            height: 82
          };
          drawShadow(this.topGraphics, rect, this.visibleHeight, data.palette.shadow, {
            radius: 20,
            offsetY: 10,
            alpha: 0.3
          });
          fillRound(this.topGraphics, rect, this.visibleHeight, data.palette.panelTop, 250, 20);
          strokeRound(this.topGraphics, rect, this.visibleHeight, data.palette.border, 255, 20, 1.5, 0.75);
          fillRound(this.topGraphics, {
            x: rect.x + 16,
            y: rect.y + 20,
            width: 4,
            height: rect.height - 40
          }, this.visibleHeight, data.palette.accent, 255, 2);
          this.topLabels.place(0, {
            x: rect.x + 30,
            y: rect.y + 8,
            width: rect.width - 46,
            height: rect.height - 16
          }, (_data$toast2 = data.toast) != null ? _data$toast2 : '', {
            fontSize: 28,
            color: data.palette.text,
            visibleHeight: this.visibleHeight
          });
        };
        return ScreenView;
      }());
      function resultKey(result) {
        return result.levelId + ":" + result.outcome + ":" + result.stars + ":" + result.leaves + ":" + (result.doubled ? 1 : 0) + ":" + (result.canDoubleAd ? 1 : 0);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/session.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './board.ts', './constants.ts', './hint.ts', './shape.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, canPlace, placeCells, removeCells, checkInvariant, parseMask, unplacedCount, isWin, UNDO_STACK_MAX, FREE_UNDO, FREE_HINT, AD04_UNDO_GRANT, hintPlanFor, shapeCells;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      canPlace = module.canPlace;
      placeCells = module.placeCells;
      removeCells = module.removeCells;
      checkInvariant = module.checkInvariant;
      parseMask = module.parseMask;
      unplacedCount = module.unplacedCount;
      isWin = module.isWin;
    }, function (module) {
      UNDO_STACK_MAX = module.UNDO_STACK_MAX;
      FREE_UNDO = module.FREE_UNDO;
      FREE_HINT = module.FREE_HINT;
      AD04_UNDO_GRANT = module.AD04_UNDO_GRANT;
    }, function (module) {
      hintPlanFor = module.hintPlanFor;
    }, function (module) {
      shapeCells = module.shapeCells;
    }],
    execute: function () {
      cclegacy._RF.push({}, "016bccLTjREUYEQSSdkRMYm", "session", undefined);
      var Session = exports('Session', /*#__PURE__*/function () {
        function Session(options) {
          var _options$mode, _options$freeUndo, _options$freeHint, _options$adUndoGrant;
          this.level = void 0;
          this.mode = void 0;
          this.shapes = void 0;
          this.now = void 0;
          this.freeUndo = void 0;
          this.freeHint = void 0;
          this.adUndoGrant = void 0;
          this.onInvariantBroken = void 0;
          this.state = void 0;
          this.placements = new Map();
          this.trayRotations = new Map();
          this.undoStack = [];
          this.undoQuota = void 0;
          this.hintQuota = void 0;
          this.hintsUsedCount = 0;
          this.undosUsedCount = 0;
          this.startedAt = void 0;
          this.pausedAt = null;
          this.pausedTotalMs = 0;
          this.level = options.level;
          this.mode = (_options$mode = options.mode) != null ? _options$mode : 'casual';
          this.shapes = options.shapes;
          this.now = options.now;
          this.freeUndo = (_options$freeUndo = options.freeUndo) != null ? _options$freeUndo : FREE_UNDO;
          this.freeHint = (_options$freeHint = options.freeHint) != null ? _options$freeHint : FREE_HINT;
          this.adUndoGrant = (_options$adUndoGrant = options.adUndoGrant) != null ? _options$adUndoGrant : AD04_UNDO_GRANT;
          this.onInvariantBroken = options.onInvariantBroken;
          this.state = parseMask(options.level);
          this.undoQuota = this.freeUndo;
          this.hintQuota = this.freeHint;
          this.startedAt = this.now();
          for (var _iterator = _createForOfIteratorHelperLoose(options.level.animals), _step; !(_step = _iterator()).done;) {
            var animal = _step.value;
            this.trayRotations.set(animal.uid, 0);
          }
        }
        var _proto = Session.prototype;
        _proto.shapeOf = function shapeOf(uid) {
          return this.shapes.get(uid);
        };
        _proto.isPlaced = function isPlaced(uid) {
          return this.placements.has(uid);
        };
        _proto.placementOf = function placementOf(uid) {
          return this.placements.get(uid);
        };
        _proto.getPlacements = function getPlacements() {
          return this.placements;
        }

        /** 托盘/网格上该实例当前朝向。 */;
        _proto.rotationOf = function rotationOf(uid) {
          var _ref, _this$placements$get$, _this$placements$get;
          return (_ref = (_this$placements$get$ = (_this$placements$get = this.placements.get(uid)) == null ? void 0 : _this$placements$get.rotation) != null ? _this$placements$get$ : this.trayRotations.get(uid)) != null ? _ref : 0;
        }

        /** 网格上的已放置视图（供 UI 渲染）。 */;
        _proto.placedViews = function placedViews() {
          var out = [];
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.level.animals), _step2; !(_step2 = _iterator2()).done;) {
            var animal = _step2.value;
            var placement = this.placements.get(animal.uid);
            var shape = this.shapes.get(animal.uid);
            if (!placement || !shape) continue;
            out.push({
              uid: animal.uid,
              animalId: animal.animalId,
              rotation: placement.rotation,
              anchor: placement.anchor,
              cells: shapeCells(shape, placement.rotation)
            });
          }
          return out;
        }

        /** R-2.3 落子。 */;
        _proto.place = function place(uid, rotation, anchor) {
          var shape = this.shapes.get(uid);
          if (!shape) return {
            ok: false,
            error: 'INVALID_UID'
          };
          if (this.placements.has(uid)) return {
            ok: false,
            error: 'ALREADY_PLACED'
          };
          var error = canPlace(this.state, shape, rotation, anchor);
          if (error) return {
            ok: false,
            error: error
          };
          placeCells(this.state, shape, rotation, anchor);
          var placement = {
            uid: uid,
            rotation: rotation,
            anchor: [anchor[0], anchor[1]]
          };
          this.placements.set(uid, placement);
          this.pushAction({
            type: 'place',
            uid: uid,
            before: null,
            after: placement
          });
          this.assertInvariant();
          return {
            ok: true,
            placement: placement
          };
        };
        _proto.canDrop = function canDrop(uid, rotation, anchor) {
          var shape = this.shapes.get(uid);
          return !!shape && canPlace(this.state, shape, rotation, anchor, this.placements.get(uid)) === null;
        }

        /** 仅在松手时提交网格内移动，撤销一次即可回到原位。 */;
        _proto.move = function move(uid, anchor) {
          var before = this.placements.get(uid);
          var shape = this.shapes.get(uid);
          if (!before || !shape) return {
            ok: false,
            error: 'NOT_PLACED'
          };
          var rotation = before.rotation;
          var error = canPlace(this.state, shape, rotation, anchor, before);
          if (error) return {
            ok: false,
            error: error
          };
          if (before.anchor[0] === anchor[0] && before.anchor[1] === anchor[1]) {
            return {
              ok: true,
              placement: before
            };
          }
          var after = {
            uid: uid,
            rotation: rotation,
            anchor: [anchor[0], anchor[1]]
          };
          removeCells(this.state, shape, rotation, before.anchor);
          placeCells(this.state, shape, rotation, after.anchor);
          this.placements.set(uid, after);
          this.pushAction({
            type: 'move',
            uid: uid,
            before: before,
            after: after
          });
          this.assertInvariant();
          return {
            ok: true,
            placement: after
          };
        }

        /** R-2.6 / R-5.6 从网格拖回托盘：入栈但不消耗撤销额度。 */;
        _proto.lift = function lift(uid) {
          var placement = this.placements.get(uid);
          var shape = this.shapes.get(uid);
          if (!placement || !shape) return false;
          removeCells(this.state, shape, placement.rotation, placement.anchor);
          this.placements["delete"](uid);
          this.trayRotations.set(uid, placement.rotation);
          this.pushAction({
            type: 'lift',
            uid: uid,
            before: placement,
            after: null
          });
          this.assertInvariant();
          return true;
        }

        /** §2.4 旋转：托盘内自由旋转；网格上非法则回退原朝向（E-4）。 */;
        _proto.rotate = function rotate(uid) {
          var shape = this.shapes.get(uid);
          if (!shape) return {
            ok: false,
            error: 'INVALID_UID',
            rotation: 0
          };
          var current = this.rotationOf(uid);
          var next = (current + 1) % 4;
          // 对称形状与单格：只晃一下，朝向保持 0（§2.4、E-7）
          if (shape.distinctRotationCount === 1 || shape.cellCount === 1) {
            return {
              ok: false,
              rotation: current,
              noop: true
            };
          }
          var placement = this.placements.get(uid);
          if (!placement) {
            this.trayRotations.set(uid, next);
            return {
              ok: true,
              rotation: next
            };
          }
          // 网格上：先拿走旧占用，再尝试新朝向
          removeCells(this.state, shape, placement.rotation, placement.anchor);
          var error = canPlace(this.state, shape, next, placement.anchor);
          if (error) {
            placeCells(this.state, shape, placement.rotation, placement.anchor);
            return {
              ok: false,
              error: error,
              rotation: current
            };
          }
          placeCells(this.state, shape, next, placement.anchor);
          var after = {
            uid: uid,
            rotation: next,
            anchor: placement.anchor
          };
          this.placements.set(uid, after);
          this.pushAction({
            type: 'rotate',
            uid: uid,
            before: placement,
            after: after
          });
          this.assertInvariant();
          return {
            ok: true,
            rotation: next
          };
        }

        /** R-2.7 撤销：一次回退一个动作；额度与栈都必须有余量。 */;
        _proto.undo = function undo() {
          if (this.undoStack.length === 0 || this.undoQuota <= 0) return false;
          var action = this.undoStack.pop();
          this.applyReverse(action);
          this.undoQuota -= 1;
          this.undosUsedCount += 1;
          return true;
        }

        /** AD04 发奖：+3 撤销额度。 */;
        _proto.grantUndo = function grantUndo(amount) {
          if (amount === void 0) {
            amount = this.adUndoGrant;
          }
          this.undoQuota += amount;
        }

        /** AD03 发奖：+1 提示额度。 */;
        _proto.grantHint = function grantHint(amount) {
          if (amount === void 0) {
            amount = 1;
          }
          this.hintQuota += amount;
        }

        /** R-5.8 使用一次提示（额度 -1，hintsUsed +1）。 */;
        _proto.useHint = function useHint() {
          var _plan$target;
          if (this.hintQuota <= 0) return {
            ok: false,
            error: 'NO_QUOTA'
          };
          var plan = hintPlanFor({
            state: this.state,
            level: this.level,
            placements: this.placements,
            shapes: this.shapes
          });
          if (!plan.target && plan.ghosts.length === 0) return {
            ok: false,
            error: 'NO_HINT'
          };
          this.hintQuota -= 1;
          this.hintsUsedCount += 1;
          return {
            ok: true,
            target: (_plan$target = plan.target) != null ? _plan$target : undefined,
            ghosts: plan.ghosts
          };
        };
        /** 计时暂停/恢复（切后台、广告、暂停页）。 */
        _proto.pause = function pause() {
          if (this.pausedAt === null) this.pausedAt = this.now();
        };
        _proto.resume = function resume() {
          if (this.pausedAt !== null) {
            this.pausedTotalMs += this.now() - this.pausedAt;
            this.pausedAt = null;
          }
        };
        _proto.pushAction = function pushAction(action) {
          this.undoStack.push(action);
          if (this.undoStack.length > UNDO_STACK_MAX) this.undoStack.splice(0, this.undoStack.length - UNDO_STACK_MAX);
        };
        _proto.applyReverse = function applyReverse(action) {
          var shape = this.shapes.get(action.uid);
          if (!shape) return;
          if (action.type === 'place') {
            var _after = action.after;
            if (_after) removeCells(this.state, shape, _after.rotation, _after.anchor);
            this.placements["delete"](action.uid);
            return;
          }
          if (action.type === 'lift') {
            var _before = action.before;
            if (_before) {
              placeCells(this.state, shape, _before.rotation, _before.anchor);
              this.placements.set(action.uid, _before);
            }
            return;
          }
          // rotate / move
          var before = action.before;
          var after = action.after;
          if (after) removeCells(this.state, shape, after.rotation, after.anchor);
          if (before) {
            placeCells(this.state, shape, before.rotation, before.anchor);
            this.placements.set(action.uid, before);
          }
          this.assertInvariant();
        };
        _proto.assertInvariant = function assertInvariant() {
          var message = checkInvariant(this.state, this.placements, this.shapes);
          if (message && this.onInvariantBroken) this.onInvariantBroken(message);
        };
        _createClass(Session, [{
          key: "board",
          get: function get() {
            return this.state;
          }
        }, {
          key: "undoLeft",
          get: function get() {
            return this.undoQuota;
          }
        }, {
          key: "hintsLeft",
          get: function get() {
            return this.hintQuota;
          }
        }, {
          key: "hintsUsed",
          get: function get() {
            return this.hintsUsedCount;
          }
        }, {
          key: "undosUsed",
          get: function get() {
            return this.undosUsedCount;
          }
        }, {
          key: "undoStackDepth",
          get: function get() {
            return this.undoStack.length;
          }
        }, {
          key: "filledCells",
          get: function get() {
            return this.state.filledCells;
          }
        }, {
          key: "terrainCells",
          get: function get() {
            return this.state.terrainCells;
          }
        }, {
          key: "unplaced",
          get: function get() {
            return unplacedCount(this.state, this.level);
          }
        }, {
          key: "elapsedMs",
          get: function get() {
            var _this$pausedAt;
            var end = (_this$pausedAt = this.pausedAt) != null ? _this$pausedAt : this.now();
            return Math.max(0, end - this.startedAt - this.pausedTotalMs);
          }

          /** R-2.4 / R-2.9：休闲模式无失败；挑战模式超时判负。 */
        }, {
          key: "status",
          get: function get() {
            if (isWin(this.state, this.level)) return 'won';
            if (this.mode === 'challenge' && this.elapsedMs > this.level.timeLimit * 1000) return 'lost';
            return 'playing';
          }
        }]);
        return Session;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/SettingsScreen.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts'], function (exports) {
  var _extends, cclegacy, resultRect;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      resultRect = module.resultRect;
    }],
    execute: function () {
      exports('renderSettings', renderSettings);
      cclegacy._RF.push({}, "f551a2XeShMkpZBdDu5qpN+", "SettingsScreen", undefined);
      function renderSettings(ui, data, confirmReset, onReset) {
        var panel = _extends({}, resultRect(data.layout), {
          y: 170,
          height: 760
        });
        ui.panel(panel, data);
        ui.labels.place(0, {
          x: panel.x,
          y: panel.y + 24,
          width: panel.width,
          height: 64
        }, data.textOf('settings.title'), {
          fontSize: 34,
          color: data.palette.text,
          shadow: data.palette.isDark,
          visibleHeight: ui.visibleHeight
        });
        var rows = [{
          name: data.textOf('settings.music'),
          value: data.settings.music,
          cb: ui.callbacks.onToggleMusic
        }, {
          name: data.textOf('settings.sfx'),
          value: data.settings.sfx,
          cb: ui.callbacks.onToggleSfx
        }, {
          name: data.textOf('settings.haptics'),
          value: data.settings.haptics,
          cb: ui.callbacks.onToggleHaptics
        }, {
          name: data.textOf('settings.freeJump'),
          value: data.settings.freeJump,
          cb: ui.callbacks.onToggleFreeJump
        }];
        rows.forEach(function (row, i) {
          var rect = {
            x: panel.x + 30,
            y: panel.y + 104 + i * 92,
            width: panel.width - 60,
            height: 80
          };
          ui.card(rect, data, 20);
          ui.labels.place(1 + i, {
            x: rect.x + 24,
            y: rect.y + 12,
            width: rect.width - 220,
            height: 64
          }, row.name, {
            fontSize: 30,
            color: data.palette.text,
            align: 'left',
            visibleHeight: ui.visibleHeight
          });
          ui.button({
            x: rect.x + rect.width - 172,
            y: rect.y + 14,
            width: 152,
            height: 60
          }, row.value ? 'ON' : 'OFF', row.cb, data, row.value ? 'primary' : 'ghost', 24);
        });
        ui.button({
          x: panel.x + 30,
          y: panel.y + 104 + rows.length * 92 + 8,
          width: panel.width - 60,
          height: 72
        }, confirmReset ? data.textOf('common.yes') : data.textOf('confirm.clearProgress'), onReset, data, 'danger', 24);
        ui.button({
          x: panel.x + 30,
          y: panel.y + 562,
          width: panel.width - 60,
          height: 60
        }, data.textOf('settings.editor'), ui.callbacks.onOpenLevelEditor, data, 'ghost', 24);
        ui.button({
          x: panel.x + 30,
          y: panel.y + panel.height - 90,
          width: panel.width - 60,
          height: 72
        }, data.textOf('common.close'), ui.callbacks.onClose, data, 'ghost', 28);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/shape.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        buildShapeRotations: buildShapeRotations,
        makeShape: makeShape,
        normalize: normalize,
        patternToCells: patternToCells,
        rotationBBox: rotationBBox,
        shapeBBox: shapeBBox,
        shapeCells: shapeCells
      });
      cclegacy._RF.push({}, "edb36/vD25HHqM82/pHX8Le", "shape", undefined);
      /**
       * 形状归一化与旋转（§13.1）。
       *
       * 旋转以形状自身包围盒左上角为原点，转完重新归一化——不引入平移误差。
       * `rotations` 长度恒为 4，`Placement.rotation ∈ 0..3` 可直接索引，永不越界。
       */
      var cellsKey = exports('cellsKey', function cellsKey(cells) {
        return cells.map(function (_ref) {
          var x = _ref[0],
            y = _ref[1];
          return x + "," + y;
        }).join('|');
      });

      /** 归一化：平移到左上角 (0,0)，按 (y, x) 升序（§13.1）。 */
      function normalize(cells) {
        if (cells.length === 0) return [];
        var minX = Number.POSITIVE_INFINITY;
        var minY = Number.POSITIVE_INFINITY;
        for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
          var _step$value = _step.value,
            x = _step$value[0],
            y = _step$value[1];
          if (x < minX) minX = x;
          if (y < minY) minY = y;
        }
        return cells.map(function (_ref2) {
          var x = _ref2[0],
            y = _ref2[1];
          return [x - minX, y - minY];
        }).sort(function (a, b) {
          return a[1] - b[1] || a[0] - b[0];
        });
      }

      /** 屏幕坐标（x 右、y 下）下顺时针 90°：(x, y) -> (-y, x)（§13.1）。 */
      var rotCW = exports('rotCW', function rotCW(c) {
        return [-c[1], c[0]];
      });
      function buildShapeRotations(base) {
        var cells = normalize(base);
        var rotations = [cells];
        var cur = cells;
        for (var i = 1; i < 4; i++) {
          cur = normalize(cur.map(rotCW));
          rotations.push(cur); // 不去重，长度恒为 4
        }

        var distinct = new Set(rotations.map(cellsKey)).size;
        return {
          cells: cells,
          rotations: rotations,
          distinctRotationCount: distinct
        };
      }
      function makeShape(id, starRating, base) {
        var built = buildShapeRotations(base);
        return {
          id: id,
          cellCount: built.cells.length,
          cells: built.cells,
          rotations: built.rotations,
          distinctRotationCount: built.distinctRotationCount,
          starRating: starRating
        };
      }

      /** 取某朝向的单元集合（长度恒为 4，索引安全）。 */
      function shapeCells(shape, rotation) {
        var _shape$rotations;
        return (_shape$rotations = shape.rotations[rotation & 3]) != null ? _shape$rotations : shape.cells;
      }

      /** 形状包围盒尺寸。 */
      function shapeBBox(cells) {
        var width = 0;
        var height = 0;
        for (var _iterator2 = _createForOfIteratorHelperLoose(cells), _step2; !(_step2 = _iterator2()).done;) {
          var _step2$value = _step2.value,
            x = _step2$value[0],
            y = _step2$value[1];
          if (x + 1 > width) width = x + 1;
          if (y + 1 > height) height = y + 1;
        }
        return {
          width: width,
          height: height
        };
      }

      /** 每个朝向的包围盒尺寸（供托盘/拖拽渲染使用）。 */
      function rotationBBox(shape, rotation) {
        return shapeBBox(shapeCells(shape, rotation));
      }

      /** 把图案字符网格（'X'/'#'/'.'）转成格坐标列表，用于 cfg/shapes.json。 */
      function patternToCells(pattern) {
        var cells = [];
        for (var y = 0; y < pattern.length; y++) {
          var _pattern$y;
          var row = (_pattern$y = pattern[y]) != null ? _pattern$y : '';
          for (var x = 0; x < row.length; x++) {
            if (row[x] === 'X') cells.push([x, y]);
          }
        }
        return cells;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/SkinShopScreen.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts'], function (exports) {
  var _extends, cclegacy, resultRect;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      resultRect = module.resultRect;
    }],
    execute: function () {
      exports('renderSkins', renderSkins);
      cclegacy._RF.push({}, "68675mMYDdDlYMGiT8YMlqQ", "SkinShopScreen", undefined);
      function renderSkins(ui, data) {
        var panel = _extends({}, resultRect(data.layout), {
          y: 250,
          height: 108 + data.skins.length * 132 + 96 + 30
        });
        ui.panel(panel, data);
        ui.labels.place(0, {
          x: panel.x,
          y: panel.y + 24,
          width: panel.width,
          height: 64
        }, data.textOf('skin.title'), {
          fontSize: 44,
          color: data.palette.text,
          shadow: data.palette.isDark,
          visibleHeight: ui.visibleHeight
        });
        data.skins.forEach(function (skin, i) {
          var row = {
            x: panel.x + 30,
            y: panel.y + 108 + i * 132,
            width: panel.width - 60,
            height: 116
          };
          var state = data.skinRow(skin.id);
          ui.card(row, data, 20);
          // 皮肤色卡：一眼看到这套配色
          var swatch = {
            x: row.x + 14,
            y: row.y + 14,
            width: 88,
            height: row.height - 28
          };
          ui.chip(swatch, skin.palette.board, 16);
          ui.chip({
            x: swatch.x + 10,
            y: swatch.y + 10,
            width: 30,
            height: 30
          }, skin.palette.cell, 10);
          ui.chip({
            x: swatch.x + 48,
            y: swatch.y + 10,
            width: 30,
            height: 30
          }, skin.palette.hole, 10);
          ui.chip({
            x: swatch.x + 10,
            y: swatch.y + 48,
            width: 30,
            height: 30
          }, skin.palette.accent, 10);
          ui.labels.place(1 + i * 2, {
            x: row.x + 116,
            y: row.y + 14,
            width: row.width - 330,
            height: 44
          }, "" + skin.name + (state.equipped ? " \xB7 " + data.textOf('skin.equipped') : ''), {
            fontSize: 28,
            color: data.palette.text,
            align: 'left',
            visibleHeight: ui.visibleHeight
          });
          var actionRect = {
            x: row.x + row.width - 208,
            y: row.y + 18,
            width: 190,
            height: 80
          };
          if (state.unlocked) {
            ui.button(actionRect, data.textOf('skin.equipped'), function () {
              return ui.callbacks.onEquipSkin(skin.id);
            }, data, 'primary', 24);
          } else if (state.canWatchAd) {
            ui.button(actionRect, data.textOf('skin.unlockAd'), function () {
              return ui.callbacks.onUnlockSkinAd(skin.id);
            }, data, 'secondary', 22);
          } else {
            ui.labels.place(2 + i * 2, {
              x: row.x + row.width - 220,
              y: row.y + 34,
              width: 200,
              height: 48
            }, data.textOf('skin.locked'), {
              fontSize: 22,
              color: data.palette.muted,
              align: 'right',
              visibleHeight: ui.visibleHeight
            });
          }
        });
        ui.button({
          x: panel.x + 30,
          y: panel.y + panel.height - 96,
          width: panel.width - 60,
          height: 80
        }, data.textOf('common.close'), ui.callbacks.onClose, data, 'ghost', 28);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/stamina.ts", ['cc', './constants.ts'], function (exports) {
  var cclegacy, CLOCK_ROLLBACK_TOLERANCE_MS, MAX_STAMINA, DAILY_LOGIN_STAMINA_BONUS, STAMINA_REGEN_SEC;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CLOCK_ROLLBACK_TOLERANCE_MS = module.CLOCK_ROLLBACK_TOLERANCE_MS;
      MAX_STAMINA = module.MAX_STAMINA;
      DAILY_LOGIN_STAMINA_BONUS = module.DAILY_LOGIN_STAMINA_BONUS;
      STAMINA_REGEN_SEC = module.STAMINA_REGEN_SEC;
    }],
    execute: function () {
      exports({
        applyLoginBonus: applyLoginBonus,
        grantStamina: grantStamina,
        regen: regen,
        spendStamina: spendStamina,
        staminaRecoverRemainMs: staminaRecoverRemainMs
      });
      cclegacy._RF.push({}, "6050bBj5pdLzbfl2Yad0Owj", "stamina", undefined);
      function regen(now, s) {
        // 时间回拨：不补体力，把读条起点拉回当前时间（§13.7 / §13.12）
        if (now < s.lastRecoverAt - CLOCK_ROLLBACK_TOLERANCE_MS) {
          return {
            current: s.current,
            lastRecoverAt: now
          };
        }
        if (s.current >= MAX_STAMINA) return {
          current: MAX_STAMINA,
          lastRecoverAt: now
        };
        var period = STAMINA_REGEN_SEC * 1000;
        var gained = Math.floor((now - s.lastRecoverAt) / period);
        if (gained <= 0) return s;
        var current = Math.min(MAX_STAMINA, s.current + gained);
        // 达到上限：丢弃余数并停止读条；未满：只前进整数个周期，保留余数
        var lastRecoverAt = current === MAX_STAMINA ? now : s.lastRecoverAt + gained * period;
        return {
          current: current,
          lastRecoverAt: lastRecoverAt
        };
      }

      /** 扣 1 点体力（调用前必须先 regen）。 */
      function spendStamina(s) {
        if (s.current < 1) return {
          state: s,
          ok: false
        };
        return {
          state: {
            current: s.current - 1,
            lastRecoverAt: s.lastRecoverAt
          },
          ok: true
        };
      }

      /** 发放体力（AD01 / 每日首登），按上限截断。 */
      function grantStamina(now, s, amount) {
        var current = Math.min(MAX_STAMINA, s.current + amount);
        if (current >= MAX_STAMINA) return {
          current: current,
          lastRecoverAt: now
        };
        return {
          current: current,
          lastRecoverAt: s.lastRecoverAt
        };
      }

      /** 每日首登 +3（与广告叠加，仍受上限约束）。 */
      function applyLoginBonus(now, s) {
        return grantStamina(now, regen(now, s), DAILY_LOGIN_STAMINA_BONUS);
      }

      /** 距离下一点体力恢复的剩余毫秒（满体力为 0）。 */
      function staminaRecoverRemainMs(now, s) {
        if (s.current >= MAX_STAMINA) return 0;
        var period = STAMINA_REGEN_SEC * 1000;
        var elapsed = Math.max(0, now - s.lastRecoverAt);
        return Math.max(0, period - elapsed % period);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/stars.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        mergeStars: mergeStars,
        starsFor: starsFor
      });
      cclegacy._RF.push({}, "abe8aRupmFMZb2KtcFuc4Dz", "stars", undefined);
      /**
       * 星级规则（§4.7、§13.10）。优先级从高到低，命中即止。
       */
      function starsFor(mode, elapsedMs, hintsUsed, level) {
        if (mode === 'casual') {
          if (hintsUsed === 0) return 3;
          if (hintsUsed === 1) return 2;
          return 1;
        }
        // 挑战模式：[FULL]，逻辑先备好，MVP 不开放入口。
        if (hintsUsed >= 1) return 1;
        if (elapsedMs <= level.parTime * 1000) return 3;
        if (elapsedMs <= level.timeLimit * 1000) return 2;
        return 0;
      }

      /** 星级只增不减（§4.7）。 */
      function mergeStars(history, current) {
        return Math.max(history, current);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/style.ts", ['cc', './theme.ts'], function (exports) {
  var cclegacy, Color, hexToRgba, withAlpha;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
    }, function (module) {
      hexToRgba = module.hexToRgba;
      withAlpha = module.withAlpha;
    }],
    execute: function () {
      exports({
        bottomLeft: bottomLeft,
        colorOf: colorOf,
        drawButtonFace: drawButtonFace,
        drawGlow: drawGlow,
        drawPanel: drawPanel,
        drawPaw: drawPaw,
        drawPill: drawPill,
        drawShadow: drawShadow,
        drawStar: drawStar,
        drawWell: drawWell,
        fillGradient: fillGradient,
        fillRound: fillRound,
        rgbaOf: rgbaOf,
        strokeRound: strokeRound
      });
      cclegacy._RF.push({}, "d99edjI8n9LVI+1iajYL6gI", "style", undefined);
      function colorOf(hex, alpha) {
        if (alpha === void 0) {
          alpha = 255;
        }
        var _hexToRgba = hexToRgba(hex, alpha),
          r = _hexToRgba.r,
          g = _hexToRgba.g,
          b = _hexToRgba.b,
          a = _hexToRgba.a;
        return new Color(r, g, b, a);
      }

      /** 设计坐标（左上角原点）→ 节点坐标（左下角原点）。 */
      function bottomLeft(x, y, height, visibleHeight) {
        return {
          x: x,
          y: visibleHeight - y - height
        };
      }

      /** 解析 #rrggbb / #rrggbbaa；给需要手算混色的地方用。 */
      function rgbaOf(hex, alpha) {
        if (alpha === void 0) {
          alpha = 255;
        }
        return hexToRgba(hex, alpha);
      }
      function fillRound(g, rect, visibleHeight, hex, alpha, radius) {
        if (alpha === void 0) {
          alpha = 255;
        }
        if (radius === void 0) {
          radius = 0;
        }
        var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        g.fillColor = colorOf(hex, alpha);
        if (radius > 0) g.roundRect(pos.x, pos.y, rect.width, rect.height, Math.min(radius, Math.min(rect.width, rect.height) / 2));else g.rect(pos.x, pos.y, rect.width, rect.height);
        g.fill();
      }

      /** 爪印中心使用设计坐标。 */
      function drawPaw(g, x, y, height, size, color) {
        g.fillColor = colorOf(color);
        var cy = height - y;
        g.ellipse(x, cy - size * 0.18, size * 0.32, size * 0.24);
        for (var _i = 0, _arr = [-1.5, -0.5, 0.5, 1.5]; _i < _arr.length; _i++) {
          var i = _arr[_i];
          g.ellipse(x + i * size * 0.25, cy + (Math.abs(i) > 1 ? 0.10 : 0.29) * size, size * 0.105, size * 0.14);
        }
        g.fill();
      }
      function strokeRound(g, rect, visibleHeight, hex, alpha, radius, lineWidth, inset) {
        if (lineWidth === void 0) {
          lineWidth = 2;
        }
        if (inset === void 0) {
          inset = 0;
        }
        var pos = bottomLeft(rect.x + inset, rect.y + inset, rect.height - inset * 2, visibleHeight);
        g.strokeColor = colorOf(hex, alpha);
        g.lineWidth = lineWidth;
        g.roundRect(pos.x, pos.y, Math.max(1, rect.width - inset * 2), Math.max(1, rect.height - inset * 2), Math.max(0, Math.min(radius, Math.min(rect.width, rect.height) / 2) - inset));
        g.stroke();
      }
      function cornerInset(distance, radius) {
        if (radius <= 0) return 0;
        if (distance >= radius) return 0;
        var d = Math.max(0, distance);
        var inner = radius * radius - (radius - d) * (radius - d);
        return radius - Math.sqrt(Math.max(0, inner));
      }

      /** 圆角矩形竖向渐变（分带填充，圆角处按圆弧收窄，不会漏出方角）。 */
      function fillGradient(g, rect, visibleHeight, radius, top, bottom, steps) {
        var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        var w = rect.width;
        var h = rect.height;
        var r = Math.max(0, Math.min(radius, Math.min(w, h) / 2));
        g.fillColor = colorOf(bottom);
        if (r > 0) g.roundRect(pos.x, pos.y, w, h, r);else g.rect(pos.x, pos.y, w, h);
        g.fill();
        if (top === bottom || h <= 0) return;

        // 只在上下两个圆角区域细分，中间一整段；每条带按它最靠近圆角的那条边取内缩量，
        // 这样既不会露出方角，也不会在直边上留下一条“底色边”。
        var edge = Math.min(r, h / 2);
        // 圆角区细分成 8 段左右，中间按每 ~20px 一条；够密才不会出现色带，
        // 同时总条数仍在几十个 quad 的量级（Graphics 只有一个 draw call）。
        var cornerSteps = Math.max(4, Math.min(18, Math.round(edge / 2)));
        var midSteps = Math.max(2, Math.min(64, Math.round((h - edge * 2) / 20)));
        var cuts = [0];
        for (var i = 0; i <= cornerSteps; i++) cuts.push(edge * i / cornerSteps);
        for (var _i2 = 1; _i2 < midSteps; _i2++) cuts.push(edge + (h - edge * 2) * _i2 / midSteps);
        cuts.push(h - edge);
        for (var _i3 = 0; _i3 <= cornerSteps; _i3++) cuts.push(h - edge + edge * _i3 / cornerSteps);
        for (var k = 0; k < cuts.length - 1; k++) {
          var _cuts$k, _cuts;
          var a = (_cuts$k = cuts[k]) != null ? _cuts$k : 0;
          var b = (_cuts = cuts[k + 1]) != null ? _cuts : 0;
          if (b - a < 0.01) continue;
          var inset = Math.max(cornerInset(a, r), cornerInset(h - b, r));
          var t = (a + b) / 2 / h;
          g.fillColor = colorOf(mixHex(top, bottom, t));
          g.rect(pos.x + inset, pos.y + h - b, Math.max(0.5, w - inset * 2), b - a + 0.6);
          g.fill();
        }
      }
      function mixHex(a, b, t) {
        var ca = hexToRgba(a);
        var cb = hexToRgba(b);
        var mix = function mix(x, y) {
          return Math.round(x + (y - x) * t);
        };
        return "#" + mix(ca.r, cb.r).toString(16).padStart(2, '0') + mix(ca.g, cb.g).toString(16).padStart(2, '0') + mix(ca.b, cb.b).toString(16).padStart(2, '0');
      }
      /** 柔和投影：3 层低透明度圆角矩形，越往下越大越淡。 */
      function drawShadow(g, rect, visibleHeight, color, options) {
        var _options$radius, _options$offsetY, _options$alpha, _options$spread;
        if (options === void 0) {
          options = {};
        }
        var radius = (_options$radius = options.radius) != null ? _options$radius : 24;
        var offsetY = (_options$offsetY = options.offsetY) != null ? _options$offsetY : 12;
        var alpha = (_options$alpha = options.alpha) != null ? _options$alpha : 0.32;
        var spread = (_options$spread = options.spread) != null ? _options$spread : 10;
        for (var i = 2; i >= 0; i--) {
          var grow = spread * (0.35 + i * 0.5);
          var layer = {
            x: rect.x - grow,
            y: rect.y - grow * 0.4 + offsetY * (0.45 + i * 0.28),
            width: rect.width + grow * 2,
            height: rect.height + grow * 0.8
          };
          fillRound(g, layer, visibleHeight, withAlpha(color, alpha * (0.5 - i * 0.12)), 255, radius + grow * 0.7);
        }
      }
      /** 主面板：投影 + 渐变 + 描边 + 顶部高光。 */
      function drawPanel(g, rect, visibleHeight, options) {
        var _options$radius2;
        var radius = (_options$radius2 = options.radius) != null ? _options$radius2 : 28;
        if (options.shadow) {
          var _options$shadowOffset, _options$shadowAlpha;
          drawShadow(g, rect, visibleHeight, options.shadow, {
            radius: radius,
            offsetY: (_options$shadowOffset = options.shadowOffset) != null ? _options$shadowOffset : 14,
            alpha: (_options$shadowAlpha = options.shadowAlpha) != null ? _options$shadowAlpha : 0.34
          });
        }
        fillGradient(g, rect, visibleHeight, radius, options.top, options.bottom);
        if (options.border) {
          strokeRound(g, rect, visibleHeight, options.border, 255, radius, 1.5, 0.75);
        }
        if (options.rim !== false && options.highlight) {
          var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
          g.strokeColor = colorOf(options.highlight);
          g.lineWidth = 1.5;
          g.moveTo(pos.x + radius * 0.8, pos.y + rect.height - 1.5);
          g.lineTo(pos.x + rect.width - radius * 0.8, pos.y + rect.height - 1.5);
          g.stroke();
        }
      }

      /** 凹槽：内部填充 + 顶部内阴影 + 下缘微亮，用于托盘槽位 / 棋盘外框。 */
      function drawWell(g, rect, visibleHeight, fill, radius, shadow) {
        if (shadow === void 0) {
          shadow = '000000';
        }
        fillRound(g, rect, visibleHeight, fill, 255, radius);
        var pos = bottomLeft(rect.x, rect.y, rect.height, visibleHeight);
        // 顶部内阴影：沿上缘一条渐隐的深色带
        g.fillColor = colorOf(withAlpha(shadow, 0.28));
        g.roundRect(pos.x + 1, pos.y + rect.height - 8, rect.width - 2, 7, radius * 0.7);
        g.fill();
        // 下缘反光
        g.strokeColor = colorOf(withAlpha('#ffffff', 0.08));
        g.lineWidth = 1;
        g.moveTo(pos.x + radius, pos.y + 1.5);
        g.lineTo(pos.x + rect.width - radius, pos.y + 1.5);
        g.stroke();
      }
      /** 在节点本地坐标（0,0 起）画一个“厚度感”按钮。返回面高度，便于对齐文字。 */
      function drawButtonFace(g, width, height, options) {
        var _options$radius3, _options$highlight;
        var radius = Math.min((_options$radius3 = options.radius) != null ? _options$radius3 : 20, Math.min(width, height) / 2);
        var lip = Math.max(3, Math.round(height * 0.075));
        g.clear();
        if (options.pressed) {
          // 按下：厚边被压扁，面整体下移
          g.fillColor = colorOf(options.lip);
          g.roundRect(0, 0, width, height, radius);
          g.fill();
          g.fillColor = colorOf(mixHex(options.fill, '#000000', 0.12));
          g.roundRect(0, 1, width, height - 3, radius);
          g.fill();
        } else {
          g.fillColor = colorOf(options.lip);
          g.roundRect(0, 0, width, height, radius);
          g.fill();
          fillGradient(g, {
            x: 0,
            y: 0,
            width: width,
            height: height - lip
          }, height, radius, mixHex(options.fill, '#ffffff', 0.14), options.fill);
        }
        // 顶部内高光
        var top = options.pressed ? height - 3 : height;
        g.strokeColor = colorOf((_options$highlight = options.highlight) != null ? _options$highlight : withAlpha('#ffffff', 0.34));
        g.lineWidth = 1.5;
        g.moveTo(radius * 0.9, top - 1.5);
        g.lineTo(width - radius * 0.9, top - 1.5);
        g.stroke();
        // 外描边（顶面）
        g.strokeColor = colorOf(withAlpha('#000000', 0.12));
        g.lineWidth = 1;
        g.roundRect(0.5, 0.5, width - 1, height - 1, radius);
        g.stroke();
        if (options.outline) {
          g.strokeColor = colorOf(options.outline);
          g.lineWidth = 3;
          g.roundRect(1.5, 1.5, width - 3, height - 3, radius - 1);
          g.stroke();
        }
      }

      /** 胶囊标签底（HUD 数值、结算叶片）。 */
      function drawPill(g, rect, visibleHeight, fill, alpha) {
        if (alpha === void 0) {
          alpha = 255;
        }
        fillRound(g, rect, visibleHeight, fill, alpha, Math.min(rect.height / 2, 24));
      }

      /** 五角星：图鉴/关卡/结算用矢量星，避免字体 emoji 在部分小游戏环境不显示。 */
      function drawStar(g, centerX, centerY, radius, filled, color, lineWidth) {
        if (lineWidth === void 0) {
          lineWidth = 2;
        }
        var inner = radius * 0.45;
        for (var i = 0; i < 10; i++) {
          var angle = Math.PI / 2 + i * Math.PI / 5;
          var r = i % 2 === 0 ? radius : inner;
          var x = centerX + Math.cos(angle) * r;
          var y = centerY + Math.sin(angle) * r;
          if (i === 0) g.moveTo(x, y);else g.lineTo(x, y);
        }
        g.close();
        if (filled) {
          g.fillColor = colorOf(color);
          g.fill();
        } else {
          g.strokeColor = colorOf(color);
          g.lineWidth = lineWidth;
          g.stroke();
        }
      }

      /** 软光斑：几层同心圆叠加，模拟径向渐变（用于背景聚光）。 */
      function drawGlow(g, centerX, centerY, radiusX, radiusY, visibleHeight, color, alpha, layers) {
        if (layers === void 0) {
          layers = 6;
        }
        var cy = visibleHeight - centerY;
        for (var i = layers; i >= 1; i--) {
          var t = i / layers;
          g.fillColor = colorOf(color, Math.round(alpha * 255 * (1 - t) * 1.6 / layers));
          g.ellipse(centerX, cy, radiusX * t, radiusY * t);
          g.fill();
        }
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/telemetry.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, TELEMETRY_BUFFER_MAX;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      TELEMETRY_BUFFER_MAX = module.TELEMETRY_BUFFER_MAX;
    }],
    execute: function () {
      cclegacy._RF.push({}, "53063l19e5Djbe2obr4fMQ2", "telemetry", undefined);
      var Telemetry = exports('Telemetry', /*#__PURE__*/function () {
        function Telemetry(sink, enabled, max) {
          if (enabled === void 0) {
            enabled = true;
          }
          if (max === void 0) {
            max = TELEMETRY_BUFFER_MAX;
          }
          this.buffer = [];
          this.dropped = 0;
          this.enabled = void 0;
          this.sink = void 0;
          this.max = void 0;
          this.sink = sink;
          this.enabled = enabled;
          this.max = max;
        }
        var _proto = Telemetry.prototype;
        _proto.track = function track(event, params) {
          if (params === void 0) {
            params = {};
          }
          if (!this.enabled) return;
          if (this.buffer.length >= this.max) {
            this.dropped += 1;
            return;
          }
          this.buffer.push({
            event: event,
            params: params
          });
        };
        _proto.flush = function flush() {
          if (!this.enabled) return;
          if (this.dropped > 0) {
            this.buffer.push({
              event: 'telemetry_drop',
              params: {
                droppedCount: this.dropped,
                reason: 'buffer_full'
              }
            });
            this.dropped = 0;
          }
          for (var _iterator = _createForOfIteratorHelperLoose(this.buffer), _step; !(_step = _iterator()).done;) {
            var record = _step.value;
            try {
              this.sink.track(record.event, record.params);
            } catch (_unused2) {
              this.dropped += 1;
            }
          }
          this.buffer = [];
          try {
            this.sink.flush();
          } catch (_unused) {
            /* 忽略 */
          }
        };
        _createClass(Telemetry, [{
          key: "size",
          get: function get() {
            return this.buffer.length;
          }
        }, {
          key: "droppedCount",
          get: function get() {
            return this.dropped;
          }
        }]);
        return Telemetry;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/theme.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        animalColor: animalColor,
        hexToRgba: hexToRgba,
        luminance: luminance,
        mix: mix,
        readableOn: readableOn,
        themeFromPalette: themeFromPalette,
        withAlpha: withAlpha
      });
      cclegacy._RF.push({}, "243a3xWg8xKvrQSADUJb4nE", "theme", undefined);
      /**
       * 主题与配色（§6.3 皮肤只改表现，不改规则）。纯数据，不 import cc。
       *
       * 只有 6 个基础色（SkinPalette）由皮肤数据提供，其余层次（面板、卡片、凹槽、
       * 阴影、主/次按钮）全部由这 6 个色**推导**出来，所以新增皮肤时不用补设计 token，
       * 也不会出现「换肤后按钮还是蓝色」的割裂感。
       */
      var clamp01 = function clamp01(v) {
        return v < 0 ? 0 : v > 1 ? 1 : v;
      };
      function channels(hex) {
        var clean = hex.replace('#', '').slice(0, 6);
        return {
          r: parseInt(clean.slice(0, 2), 16) || 0,
          g: parseInt(clean.slice(2, 4), 16) || 0,
          b: parseInt(clean.slice(4, 6), 16) || 0
        };
      }
      function toHex(value) {
        var v = Math.round(clamp01(value / 255) * 255);
        return v.toString(16).padStart(2, '0');
      }

      /** 线性混色：t=0 返回 a，t=1 返回 b。 */
      function mix(a, b, t) {
        var ca = channels(a);
        var cb = channels(b);
        var k = clamp01(t);
        return "#" + toHex(ca.r + (cb.r - ca.r) * k) + toHex(ca.g + (cb.g - ca.g) * k) + toHex(ca.b + (cb.b - ca.b) * k);
      }
      var lighten = exports('lighten', function lighten(hex, amount) {
        return mix(hex, '#ffffff', amount);
      });
      var darken = exports('darken', function darken(hex, amount) {
        return mix(hex, '#000000', amount);
      });

      /** `#rrggbb` + 0..1 alpha → `#rrggbbaa`（Graphics 的 colorOf 支持 8 位）。 */
      function withAlpha(hex, alpha) {
        var base = hex.replace('#', '').slice(0, 6);
        return "#" + base + toHex(clamp01(alpha) * 255);
      }

      /** 感知亮度 0..1（sRGB 加权，足够做「深/浅」判断）。 */
      function luminance(hex) {
        var _channels = channels(hex),
          r = _channels.r,
          g = _channels.g,
          b = _channels.b;
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      }

      /** 放在该底色上的可读文字色（深底给奶白，浅底给墨绿）。 */
      function readableOn(hex) {
        return luminance(hex) > 0.62 ? '#1f2a24' : '#fffdf5';
      }
      function themeFromPalette(palette) {
        var isDark = luminance(palette.bg) < 0.5;
        var board = palette.board,
          cell = palette.cell,
          hole = palette.hole,
          text = palette.text,
          accent = palette.accent,
          bg = palette.bg;
        var ink = readableOn(accent);
        return {
          bg: bg,
          board: board,
          cell: cell,
          hole: hole,
          text: text,
          accent: accent,
          isDark: isDark,
          panelTop: lighten(board, isDark ? 0.1 : 0.04),
          panelBottom: darken(board, isDark ? 0.16 : 0.025),
          cardTop: lighten(board, isDark ? 0.16 : 0.02),
          cardBottom: lighten(board, isDark ? 0.06 : 0.0),
          well: mix(board, hole, isDark ? 0.34 : 0.18),
          border: isDark ? withAlpha('#ffffff', 0.16) : withAlpha('#0d2a3a', 0.1),
          shadow: isDark ? withAlpha('#000000', 0.34) : withAlpha('#123247', 0.18),
          highlight: isDark ? withAlpha('#ffffff', 0.22) : withAlpha('#ffffff', 0.55),
          muted: mix(text, board, isDark ? 0.42 : 0.24),
          primary: accent,
          primaryText: ink,
          primaryLip: darken(accent, 0.26),
          secondary: isDark ? lighten(board, 0.12) : mix(board, bg, 0.54),
          secondaryText: text,
          secondaryLip: isDark ? darken(board, 0.14) : mix(board, hole, 0.52),
          danger: isDark ? '#e5695f' : '#d1483f',
          dangerText: '#fffdf5',
          success: '#6fcf97',
          overlay: isDark ? withAlpha('#04120c', 0.62) : withAlpha('#0b2230', 0.34)
        };
      }

      /** 每个动物一个稳定的占位色（MVP 无贴图，用纯色块 + emoji）。 */
      var ANIMAL_COLORS = ['#f4a261', '#e9c46a', '#8ecae6', '#90be6d', '#f28482', '#b8a1d9', '#ffb4a2', '#a8dadc', '#f6bd60', '#cdeac0', '#ffd6a5', '#bde0fe'];
      function animalColor(animalId) {
        var _ANIMAL_COLORS;
        var hash = 0;
        for (var i = 0; i < animalId.length; i++) hash = hash * 31 + animalId.charCodeAt(i) >>> 0;
        return (_ANIMAL_COLORS = ANIMAL_COLORS[hash % ANIMAL_COLORS.length]) != null ? _ANIMAL_COLORS : '#f4a261';
      }
      /** 解析 #rrggbb / #rrggbbaa 为 0..255 通道（表现层构造 Color 用）。 */
      function hexToRgba(hex, alpha) {
        if (alpha === void 0) {
          alpha = 255;
        }
        var clean = hex.replace('#', '');
        var r = parseInt(clean.slice(0, 2), 16) || 0;
        var g = parseInt(clean.slice(2, 4), 16) || 0;
        var b = parseInt(clean.slice(4, 6), 16) || 0;
        var a = clean.length >= 8 ? parseInt(clean.slice(6, 8), 16) : alpha;
        return {
          r: r,
          g: g,
          b: b,
          a: a
        };
      }

      /** 少量与皮肤无关的语义色（遮罩 / 合法性提示）。 */
      var UI_COLORS = exports('UI_COLORS', {
        overlay: '#000000',
        valid: '#5ad48a',
        invalid: '#ef5350',
        white: '#fffdf5'
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/TrayView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boardMath.ts', './config.ts', './constants.ts', './layout.ts', './nodes.ts', './style.ts', './animalArt.ts', './artSprites.ts', './theme.ts', './BoardView.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, _createClass, cclegacy, bboxOf, t, TRAY_PAGE_SIZE, trayRect, traySlotRects, pageCountOf, newLayer, addGraphics, LabelPool, fillRound, strokeRound, drawPaw, bottomLeft, colorOf, artMetaOf, animalArtFrame, ArtSpriteLayer, withAlpha, mix, animalColor, emojiOf;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      bboxOf = module.bboxOf;
    }, function (module) {
      t = module.t;
    }, function (module) {
      TRAY_PAGE_SIZE = module.TRAY_PAGE_SIZE;
    }, function (module) {
      trayRect = module.trayRect;
      traySlotRects = module.traySlotRects;
      pageCountOf = module.pageCountOf;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      strokeRound = module.strokeRound;
      drawPaw = module.drawPaw;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
    }, function (module) {
      artMetaOf = module.artMetaOf;
      animalArtFrame = module.animalArtFrame;
    }, function (module) {
      ArtSpriteLayer = module.ArtSpriteLayer;
    }, function (module) {
      withAlpha = module.withAlpha;
      mix = module.mix;
      animalColor = module.animalColor;
    }, function (module) {
      emojiOf = module.emojiOf;
    }],
    execute: function () {
      cclegacy._RF.push({}, "e1566QcpnJJrYmLP/m82+4V", "TrayView", undefined);
      var TrayView = exports('TrayView', /*#__PURE__*/function () {
        function TrayView(parent, visibleWidth, visibleHeight) {
          this.root = void 0;
          this.graphics = void 0;
          this.labels = void 0;
          this.art = void 0;
          this.visibleHeight = void 0;
          this.slots = [];
          this.signature = '';
          this.visibleHeight = visibleHeight;
          this.root = newLayer('TrayLayer', parent, visibleWidth, visibleHeight);
          this.graphics = addGraphics(this.root);
          this.art = new ArtSpriteLayer(this.root, 'TrayArt', visibleWidth, visibleHeight);
          this.labels = new LabelPool(this.root, visibleHeight);
        }
        var _proto = TrayView.prototype;
        _proto.invalidateArt = function invalidateArt() {
          this.signature = '';
        };
        _proto.tick = function tick() {
          this.art.tick();
        };
        _proto.render = function render(input) {
          var signature = this.signatureOf(input);
          if (signature === this.signature) return;
          this.signature = signature;
          var g = this.graphics;
          g.clear();
          this.art.begin();
          var area = trayRect(input.layout);
          var p = input.palette;
          fillRound(g, _extends({}, area, {
            y: area.y + 7
          }), this.visibleHeight, p.hole, 80, 42);
          fillRound(g, area, this.visibleHeight, p.board, 245, 42);
          strokeRound(g, area, this.visibleHeight, '#ffffff', 210, 42, 4, 2);
          var animals = input.level.animals;
          var rects = traySlotRects(input.layout, input.page, animals.length);
          var pageStart = Math.max(0, Math.min(input.page, pageCountOf(animals.length) - 1)) * TRAY_PAGE_SIZE;
          this.slots = [];
          this.labels.place(0, _extends({}, area, {
            y: area.y + 4,
            height: 44
          }), t('tray.guide'), {
            fontSize: 23,
            color: p.muted,
            visibleHeight: this.visibleHeight
          });
          var labelIndex = 1;
          for (var i = 0; i < rects.length; i++) {
            var _shape$rotations$rota;
            var rect = rects[i];
            var animal = animals[pageStart + i];
            if (!animal) continue;
            var placed = input.placements.has(animal.uid);
            this.slots.push({
              uid: animal.uid,
              rect: rect,
              placed: placed
            });
            var slot = {
              x: rect.x + 6,
              y: rect.y + 6,
              width: rect.width - 12,
              height: rect.height - 12
            };
            var size = Math.min(slot.width, slot.height);
            if (placed || input.draggingUid === animal.uid) {
              drawPaw(g, slot.x + slot.width / 2, slot.y + slot.height / 2, this.visibleHeight, size * 0.32, withAlpha(p.hole, 0.38));
              continue;
            }
            fillRound(g, slot, this.visibleHeight, mix(p.board, p.bg, 0.42), 235, size * 0.2);
            var shape = input.shapeOf(animal.uid);
            if (!shape) continue;
            var rotation = input.rotationOf(animal.uid);
            var cells = (_shape$rotations$rota = shape.rotations[rotation]) != null ? _shape$rotations$rota : shape.cells;
            var animalId = input.animalIdOf(animal.uid);
            var _bboxOf = bboxOf(cells),
              width = _bboxOf.width,
              height = _bboxOf.height;
            var cellSize = Math.min(138, (rect.width - 18) / width, (rect.height - 18) / height);
            var meta = artMetaOf(animalId);
            var frame = meta ? animalArtFrame(animalId) : null;
            if (meta && frame) {
              this.art.place(animal.uid, rect.x + rect.width / 2, rect.y + rect.height / 2, cellSize * meta.cols, cellSize * meta.rows, rotation, frame);
              continue;
            }
            var originX = rect.x + (rect.width - cellSize * width) / 2;
            var originY = rect.y + (rect.height - cellSize * height) / 2;
            var color = animalColor(animalId);
            for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
              var _step$value = _step.value,
                cx = _step$value[0],
                cy = _step$value[1];
              var cell = {
                x: originX + cx * cellSize,
                y: originY + cy * cellSize,
                width: cellSize,
                height: cellSize
              };
              fillRound(g, cell, this.visibleHeight, color, 255, 6);
              this.labels.place(labelIndex, {
                x: cell.x + cellSize * 0.1,
                y: cell.y + cellSize * 0.1,
                width: cellSize * 0.8,
                height: cellSize * 0.8
              }, emojiOf(animalId), {
                fontSize: Math.max(12, Math.round(cellSize * 0.8)),
                visibleHeight: this.visibleHeight
              });
              labelIndex++;
            }
          }
          this.art.end();
          this.labels.hideFrom(labelIndex);

          // 分页圆点
          var pages = pageCountOf(animals.length);
          if (pages > 1) {
            var centerX = area.x + area.width / 2;
            var dotY = area.y + area.height - 20;
            for (var _i = 0; _i < pages; _i++) {
              var active = _i === Math.max(0, Math.min(input.page, pages - 1));
              var pos = bottomLeft(centerX + (_i - (pages - 1) / 2) * 22, dotY, 8, this.visibleHeight);
              g.fillColor = colorOf(active ? p.accent : mix(p.text, p.panelBottom, 0.5), active ? 255 : 130);
              g.circle(pos.x, pos.y + 4, active ? 5 : 3.5);
              g.fill();
            }
          }
        };
        _proto.signatureOf = function signatureOf(input) {
          var placements = Array.from(input.placements.keys()).join(',');
          var rotations = input.level.animals.map(function (a) {
            return a.uid + ":" + input.rotationOf(a.uid);
          }).join(',');
          var p = input.palette;
          return [input.level.id, input.page, input.draggingUid, placements, rotations, input.layout.visibleWidth, input.layout.visibleHeight, p.panelTop, p.panelBottom, p.well, p.accent, p.border].join('|');
        };
        _createClass(TrayView, [{
          key: "currentSlots",
          get: function get() {
            return this.slots;
          }
        }, {
          key: "pageCount",
          get: function get() {
            return pageCountOf(this.slots.length);
          }
        }]);
        return TrayView;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/types.ts", ['cc'], function () {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "0bbebTuHRVF27BgzIHkJuWw", "types", undefined);
      /**
       * 核心类型（§12.1 / §12.2 / §12.3）。
       *
       * 架构硬约束（§11.2）：本层不得 import `cc` / `wx` / `tt` / DOM / `platform` / `ui`，
       * 也不读取全局时钟——时间一律由调用方作为参数传入。
       */
      /** 已归一化的格坐标：包围盒左上角为 (0,0)，x 向右、y 向下。 */
      /** 屏幕坐标（x 右、y 下）下顺时针 90° 的次数。 */
      /**
       * 难度评分的特征分量（§4.4）。由生成器写入、校验器重算比对，
       * 避免求解器版本或批次变化后难度分数悄悄漂移。
       */
      /** 渲染 / 命中测试用的已放置动物视图数据。 */
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/viewport.ts", ['cc', './constants.ts'], function (exports) {
  var cclegacy, DESIGN_WIDTH, DESIGN_HEIGHT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      DESIGN_WIDTH = module.DESIGN_WIDTH;
      DESIGN_HEIGHT = module.DESIGN_HEIGHT;
    }],
    execute: function () {
      exports({
        fitViewport: fitViewport,
        toDesignPoint: toDesignPoint
      });
      cclegacy._RF.push({}, "b2435xYb1ZMSrR4Lq5be0q9", "viewport", undefined);
      /** 左下角为原点的 Cocos 可见区坐标，供节点定位与触摸逆变换共用。 */
      function fitViewport(view, info) {
        var safe = info == null ? void 0 : info.safeArea;
        var usable = info && safe && info.screenW > 0 && info.screenH > 0 && safe.x >= 0 && safe.y >= 0 && safe.width > 0 && safe.height > 0 && safe.x + safe.width <= info.screenW && safe.y + safe.height <= info.screenH;
        var width = usable ? view.width * safe.width / info.screenW : view.width;
        var height = usable ? view.height * safe.height / info.screenH : view.height;
        var x = usable ? view.width * safe.x / info.screenW : 0;
        var y = usable ? view.height * (info.screenH - safe.y - safe.height) / info.screenH : 0;
        var scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT) || 1;
        return {
          scale: scale,
          left: x + (width - DESIGN_WIDTH * scale) / 2,
          bottom: y + (height - DESIGN_HEIGHT * scale) / 2
        };
      }
      function toDesignPoint(point, frame) {
        return {
          x: (point.x - frame.left) / frame.scale,
          y: DESIGN_HEIGHT - (point.y - frame.bottom) / frame.scale
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/wechat.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './clock.ts'], function (exports) {
  var _asyncToGenerator, _regeneratorRuntime, _createForOfIteratorHelperLoose, cclegacy, realClock;
  return {
    setters: [function (module) {
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      realClock = module.realClock;
    }],
    execute: function () {
      exports('createWechatPlatform', createWechatPlatform);
      cclegacy._RF.push({}, "a1b66OvfY1N/Kj01mSMdfjp", "wechat", undefined);

      /* §17.7 允许的例外：平台 SDK 的全局声明。 */
      var WechatStorage = /*#__PURE__*/function () {
        function WechatStorage() {}
        var _proto = WechatStorage.prototype;
        _proto.get = function get(key) {
          // 保留 SDK 读异常，由 loadSave 重试并决定是否保护主档。
          var value = wx.getStorageSync(key);
          return value === '' || value === undefined || value === null ? null : value;
        };
        _proto.set = function set(key, value) {
          wx.setStorageSync(key, value);
        };
        _proto.remove = function remove(key) {
          wx.removeStorageSync(key);
        };
        _proto.flush = function flush() {
          /* 微信存储为同步 API，无需 flush */
        };
        return WechatStorage;
      }();
      // SDK 关闭事件丢失时解除交互锁，留足完整播放和暂停的时间。
      var REWARDED_TIMEOUT_MS = 180000;

      /** 每个 adUnitId 单例（§15.2）；adSessionId 由客户端生成用于埋点幂等。 */
      var WechatAds = /*#__PURE__*/function () {
        function WechatAds(adUnitIds) {
          this.adUnitIds = void 0;
          this.rewardedCache = new Map();
          this.interstitialCache = new Map();
          this.errorListeners = [];
          this.sessionSeq = 0;
          this.adUnitIds = adUnitIds;
        }
        var _proto2 = WechatAds.prototype;
        _proto2.preload = function preload(slotId) {
          var adUnitId = this.adUnitIds[slotId];
          if (!adUnitId) return;
          var channel = this.rewardedAdFor(adUnitId);
          if (!channel.finish) void channel.ad.load()["catch"](function () {
            return undefined;
          });
        };
        _proto2.isReady = function isReady(slotId) {
          return this.adUnitIds[slotId] !== undefined;
        };
        _proto2.showRewarded = function showRewarded(slotId) {
          var _this = this;
          var adUnitId = this.adUnitIds[slotId];
          this.sessionSeq++;
          var adSessionId = "wx-" + slotId + "-" + Date.now() + "-" + this.sessionSeq;
          if (!adUnitId) return Promise.resolve({
            completed: false,
            adSessionId: adSessionId,
            error: 'NOT_CONFIGURED'
          });
          var channel = this.rewardedAdFor(adUnitId);
          if (channel.finish) return Promise.resolve({
            completed: false,
            adSessionId: adSessionId,
            error: 'AD_BUSY'
          });
          return new Promise(function (resolve) {
            var finish = function finish(completed, error) {
              if (channel.finish !== finish) return;
              channel.finish = undefined;
              clearTimeout(timeout);
              if (error === undefined) {
                resolve({
                  completed: completed,
                  adSessionId: adSessionId
                });
                return;
              }
              // 失败的实例可能迟到 onClose，不能把上一轮结果交给下一轮。
              _this.rewardedCache["delete"](adUnitId);
              resolve({
                completed: false,
                adSessionId: adSessionId,
                error: error
              });
              channel.dispose();
              for (var _iterator = _createForOfIteratorHelperLoose(_this.errorListeners), _step; !(_step = _iterator()).done;) {
                var _cb = _step.value;
                _cb(slotId, error);
              }
            };
            var timeout = setTimeout(function () {
              return finish(false, 'AD_TIMEOUT');
            }, REWARDED_TIMEOUT_MS);
            channel.finish = finish;
            var play = /*#__PURE__*/function () {
              var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
                return _regeneratorRuntime().wrap(function _callee$(_context) {
                  while (1) switch (_context.prev = _context.next) {
                    case 0:
                      _context.prev = 0;
                      _context.next = 3;
                      return channel.ad.show();
                    case 3:
                      _context.next = 14;
                      break;
                    case 5:
                      _context.prev = 5;
                      _context.t0 = _context["catch"](0);
                      if (!(channel.finish !== finish)) {
                        _context.next = 9;
                        break;
                      }
                      return _context.abrupt("return");
                    case 9:
                      _context.next = 11;
                      return channel.ad.load();
                    case 11:
                      if (!(channel.finish === finish)) {
                        _context.next = 14;
                        break;
                      }
                      _context.next = 14;
                      return channel.ad.show();
                    case 14:
                    case "end":
                      return _context.stop();
                  }
                }, _callee, null, [[0, 5]]);
              }));
              return function play() {
                return _ref.apply(this, arguments);
              };
            }();
            void play()["catch"](function (err) {
              return finish(false, err instanceof Error ? err.message : String(err));
            });
          });
        };
        _proto2.showInterstitial = /*#__PURE__*/function () {
          var _showInterstitial = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(slotId) {
            var adUnitId, ad;
            return _regeneratorRuntime().wrap(function _callee2$(_context2) {
              while (1) switch (_context2.prev = _context2.next) {
                case 0:
                  adUnitId = this.adUnitIds[slotId];
                  if (adUnitId) {
                    _context2.next = 3;
                    break;
                  }
                  return _context2.abrupt("return", {
                    shown: false,
                    error: 'NOT_CONFIGURED'
                  });
                case 3:
                  ad = this.interstitialCache.get(adUnitId);
                  if (!ad) {
                    ad = wx.createInterstitialAd({
                      adUnitId: adUnitId
                    });
                    this.interstitialCache.set(adUnitId, ad);
                  }
                  _context2.prev = 5;
                  _context2.next = 8;
                  return ad.show();
                case 8:
                  return _context2.abrupt("return", {
                    shown: true
                  });
                case 11:
                  _context2.prev = 11;
                  _context2.t0 = _context2["catch"](5);
                  return _context2.abrupt("return", {
                    shown: false,
                    error: _context2.t0 instanceof Error ? _context2.t0.message : String(_context2.t0)
                  });
                case 14:
                case "end":
                  return _context2.stop();
              }
            }, _callee2, this, [[5, 11]]);
          }));
          function showInterstitial(_x) {
            return _showInterstitial.apply(this, arguments);
          }
          return showInterstitial;
        }();
        _proto2.onError = function onError(cb) {
          this.errorListeners.push(cb);
        };
        _proto2.rewardedAdFor = function rewardedAdFor(adUnitId) {
          var cached = this.rewardedCache.get(adUnitId);
          if (cached) return cached;
          var ad = wx.createRewardedVideoAd({
            adUnitId: adUnitId
          });
          var close = function close(res) {
            return channel.finish == null ? void 0 : channel.finish((res == null ? void 0 : res.isEnded) === true);
          };
          var fail = function fail(err) {
            var _err$errMsg;
            return channel.finish == null ? void 0 : channel.finish(false, (_err$errMsg = err.errMsg) != null ? _err$errMsg : 'AD_ERROR');
          };
          var channel = {
            ad: ad,
            dispose: function dispose() {
              ad.offClose == null || ad.offClose(close);
              ad.offError == null || ad.offError(fail);
              ad.destroy == null || ad.destroy();
            }
          };
          ad.onClose(close);
          ad.onError(fail);
          this.rewardedCache.set(adUnitId, channel);
          return channel;
        };
        return WechatAds;
      }();
      var WechatPlatform = exports('WechatPlatform', /*#__PURE__*/function () {
        function WechatPlatform(env) {
          this.name = 'wechat';
          this.clock = realClock;
          this.storage = new WechatStorage();
          this.ads = void 0;
          this.leaderboard = {
            // 开放数据域榜单为 FULL 能力；MVP 只记本地最佳（§6.8）
            available: false,
            submit: function () {
              var _submit = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
                return _regeneratorRuntime().wrap(function _callee3$(_context3) {
                  while (1) switch (_context3.prev = _context3.next) {
                    case 0:
                      return _context3.abrupt("return", undefined);
                    case 1:
                    case "end":
                      return _context3.stop();
                  }
                }, _callee3);
              }));
              function submit() {
                return _submit.apply(this, arguments);
              }
              return submit;
            }(),
            readOwnBest: function () {
              var _readOwnBest = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
                return _regeneratorRuntime().wrap(function _callee4$(_context4) {
                  while (1) switch (_context4.prev = _context4.next) {
                    case 0:
                      return _context4.abrupt("return", null);
                    case 1:
                    case "end":
                      return _context4.stop();
                  }
                }, _callee4);
              }));
              function readOwnBest() {
                return _readOwnBest.apply(this, arguments);
              }
              return readOwnBest;
            }()
          };
          this.privacy = {
            isSupported: typeof wx.requirePrivacyAuthorize === 'function',
            requireAuthorize: function requireAuthorize() {
              if (typeof wx.requirePrivacyAuthorize !== 'function') return Promise.resolve(false);
              return new Promise(function (resolve) {
                wx.requirePrivacyAuthorize == null || wx.requirePrivacyAuthorize({
                  success: function success() {
                    return resolve(true);
                  },
                  fail: function fail() {
                    return resolve(false);
                  }
                });
              });
            }
          };
          this.telemetry = void 0;
          this.info = {
            platform: 'wechat',
            screenW: 750,
            screenH: 1334,
            pixelRatio: 2,
            safeArea: {
              x: 0,
              y: 0,
              width: 750,
              height: 1334
            }
          };
          this.ads = new WechatAds(env.adUnitIds);
          var enabled = env.telemetryEnabled;
          this.telemetry = {
            track: function track(event, params) {
              if (!enabled) return;
              wx.reportEvent == null || wx.reportEvent(event, params);
            },
            flush: function flush() {
              return undefined;
            }
          };
        }
        var _proto3 = WechatPlatform.prototype;
        _proto3.init = /*#__PURE__*/function () {
          var _init = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5() {
            var info, safe;
            return _regeneratorRuntime().wrap(function _callee5$(_context5) {
              while (1) switch (_context5.prev = _context5.next) {
                case 0:
                  info = wx.getSystemInfoSync();
                  safe = info.safeArea;
                  this.info = {
                    platform: 'wechat',
                    screenW: info.screenWidth,
                    screenH: info.screenHeight,
                    pixelRatio: info.pixelRatio,
                    safeArea: safe ? {
                      x: safe.left,
                      y: safe.top,
                      width: safe.width,
                      height: safe.height
                    } : {
                      x: 0,
                      y: 0,
                      width: info.screenWidth,
                      height: info.screenHeight
                    }
                  };
                  // 首次触摸后由 UI 解锁音频（§14.5）
                  return _context5.abrupt("return", Promise.resolve());
                case 4:
                case "end":
                  return _context5.stop();
              }
            }, _callee5, this);
          }));
          function init() {
            return _init.apply(this, arguments);
          }
          return init;
        }();
        _proto3.login = /*#__PURE__*/function () {
          var _login = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee6() {
            return _regeneratorRuntime().wrap(function _callee6$(_context6) {
              while (1) switch (_context6.prev = _context6.next) {
                case 0:
                  return _context6.abrupt("return", {
                    ok: false
                  });
                case 1:
                case "end":
                  return _context6.stop();
              }
            }, _callee6);
          }));
          function login() {
            return _login.apply(this, arguments);
          }
          return login;
        }();
        _proto3.getSystemInfo = function getSystemInfo() {
          return this.info;
        };
        _proto3.share = function share(payload) {
          wx.shareAppMessage(payload);
        };
        _proto3.onLifecycle = function onLifecycle(cb) {
          wx.onHide(function () {
            return cb.onHide();
          });
          wx.onShow(function () {
            return cb.onShow();
          });
        };
        _proto3.vibrate = function vibrate(kind) {
          wx.vibrateShort({
            type: kind
          });
        };
        _proto3.saveFile = function saveFile(name, text) {
          try {
            var _filePath = wx.env.USER_DATA_PATH + "/" + name;
            wx.getFileSystemManager().writeFileSync(_filePath, text, 'utf8');
            return {
              ok: true,
              detail: "\u5DF2\u5199\u5230 " + _filePath
            };
          } catch (error) {
            return {
              ok: false,
              detail: error instanceof Error ? error.message : String(error)
            };
          }
        };
        return WechatPlatform;
      }());
      function createWechatPlatform(env) {
        return new WechatPlatform(env);
      }
      cclegacy._RF.pop();
    }
  };
});

(function(r) {
  r('virtual:///prerequisite-imports/main', 'chunks:///_virtual/main'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});