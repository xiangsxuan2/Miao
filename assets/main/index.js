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

System.register("chunks:///_virtual/animalArt.ts", ['cc'], function (exports) {
  var cclegacy, resources, ImageAsset, SpriteFrame;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      resources = module.resources;
      ImageAsset = module.ImageAsset;
      SpriteFrame = module.SpriteFrame;
    }],
    execute: function () {
      exports({
        animalArtFrame: animalArtFrame,
        animalArtLoaded: animalArtLoaded,
        artMetaOf: artMetaOf,
        loadAnimalArt: loadAnimalArt
      });
      cclegacy._RF.push({}, "3397cQROVRBs7rNjpE2sbiW", "animalArt", undefined);
      var ANIMAL_ART = exports('ANIMAL_ART', {
        A01: {
          id: 'A01',
          file: 'A01-rabbit',
          cols: 1,
          rows: 1
        },
        A07: {
          id: 'A07',
          file: 'A07-cat',
          cols: 2,
          rows: 2
        },
        A08: {
          id: 'A08',
          file: 'A08-corgi',
          cols: 2,
          rows: 2
        },
        A11: {
          id: 'A11',
          file: 'A11-fox',
          cols: 2,
          rows: 3
        }
      });
      var frames = new Map();
      function artMetaOf(animalId) {
        return ANIMAL_ART[animalId];
      }

      /** 已加载的贴图；未加载/加载失败返回 null（调用方回退 emoji）。 */
      function animalArtFrame(animalId) {
        var _frames$get;
        return (_frames$get = frames.get(animalId)) != null ? _frames$get : null;
      }
      function animalArtLoaded() {
        return frames.size;
      }

      /**
       * 预加载全部美术。失败静默降级（emoji 兜底），不阻塞启动。
       * 必须在 resources bundle 可用后调用（GameEntry.initialize）。
       */
      function loadAnimalArt() {
        var entries = Object.values(ANIMAL_ART);
        return new Promise(function (resolve) {
          var pending = entries.length;
          if (pending === 0) {
            resolve();
            return;
          }
          var done = function done() {
            pending -= 1;
            if (pending === 0) resolve();
          };
          var _loop = function _loop() {
            var meta = _entries[_i];
            resources.load("art/animals/" + meta.file, ImageAsset, function (err, image) {
              if (!err && image) frames.set(meta.id, SpriteFrame.createWithImage(image));else console.warn("[animalArt] \u52A0\u8F7D\u5931\u8D25\uFF1A" + meta.file, err);
              done();
            });
          };
          for (var _i = 0, _entries = entries; _i < _entries.length; _i++) {
            _loop();
          }
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/artSprites.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './nodes.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Node, UITransform, Sprite, UIOpacity, ROTATE_MS, newLayer;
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
    }],
    execute: function () {
      cclegacy._RF.push({}, "1a3429NgEBHSZtWJ1rXpLGL", "artSprites", undefined);
      var ArtSpriteLayer = exports('ArtSpriteLayer', /*#__PURE__*/function () {
        function ArtSpriteLayer(parent, name, visibleWidth, visibleHeight) {
          this.node = void 0;
          this.visibleHeight = void 0;
          this.entries = new Map();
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
        _proto.place = function place(key, centerX, centerY, baseWidth, baseHeight, rotation, frame, opacity) {
          if (opacity === void 0) {
            opacity = 255;
          }
          var entry = this.entries.get(key);
          if (!entry) {
            entry = this.create(key, rotation);
            this.entries.set(key, entry);
          }
          this.used.add(key);
          entry.node.active = true;
          entry.transform.setContentSize(baseWidth, baseHeight);
          entry.node.setPosition(centerX, this.visibleHeight - centerY);
          if (entry.sprite.spriteFrame !== frame) entry.sprite.spriteFrame = frame;
          if (entry.opacity.opacity !== opacity) entry.opacity.opacity = opacity;
          this.animate(entry, rotation);
        }

        /** 每帧渲染后调用，隐藏本轮没用到的节点。 */;
        _proto.end = function end() {
          for (var _iterator = _createForOfIteratorHelperLoose(this.entries), _step; !(_step = _iterator()).done;) {
            var _step$value = _step.value,
              key = _step$value[0],
              entry = _step$value[1];
            if (!this.used.has(key)) entry.node.active = false;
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
            startedAt: 0
          };
        };
        _proto.animate = function animate(entry, rotation) {
          var now = Date.now();
          if (entry.rotation !== rotation) {
            // 只可能是 +1（点击旋转）或 -1（撤销回退），其余按最短方向处理
            var steps = (rotation - entry.rotation + 4) % 4;
            if (steps === 3) steps = -1;
            var target = entry.angle - 90 * steps;
            entry.from = entry.angle;
            entry.to = target;
            entry.startedAt = now;
            entry.rotation = rotation;
          }
          if (entry.startedAt === 0 || entry.from === entry.to) {
            entry.angle = entry.to;
          } else {
            var t = Math.min(1, (now - entry.startedAt) / ROTATE_MS);
            // ease-out，和 90ms 的手感匹配
            var eased = 1 - (1 - t) * (1 - t);
            entry.angle = entry.from + (entry.to - entry.from) * eased;
            if (t >= 1) {
              entry.angle = entry.to;
              entry.from = entry.to;
            }
          }
          entry.node.angle = entry.angle;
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
      function canPlace(state, shape, rotation, anchor) {
        if (rotation < 0 || rotation > 3) return 'INVALID_ROTATION';
        var cells = shapeCells(shape, rotation);
        for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
          var _step$value = _step.value,
            x = _step$value[0],
            y = _step$value[1];
          var gx = anchor[0] + x;
          var gy = anchor[1] + y;
          if (gx < 0 || gy < 0 || gx >= state.cols || gy >= state.rows) return 'OUT_OF_BOUNDS';
          var i = idx(gx, gy, state.cols);
          if (state.terrain[i] !== 1) return 'TERRAIN';
          if (state.occupied[i] === 1) return 'OCCUPIED';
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
        var marks = new Set(filled.map(function (_ref) {
          var x = _ref[0],
            y = _ref[1];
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

System.register("chunks:///_virtual/boardMath.ts", ['cc', './constants.ts'], function (exports) {
  var cclegacy, MAX_CELL_PX, MIN_CELL_PX, SNAP_RATIO;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MAX_CELL_PX = module.MAX_CELL_PX;
      MIN_CELL_PX = module.MIN_CELL_PX;
      SNAP_RATIO = module.SNAP_RATIO;
    }],
    execute: function () {
      exports({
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
      var clamp = exports('clamp', function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
      });

      /** cellSize = clamp(min(boardW/cols, boardH/rows), 32, 96)（§4.5、§14.1）。 */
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
  var _extends, _createForOfIteratorHelperLoose, _createClass, cclegacy, layoutFor, cellToPixel, boardRect, newLayer, addGraphics, LabelPool, fillRound, fillGradient, strokeRound, bottomLeft, colorOf, animalArtFrame, artMetaOf, ArtSpriteLayer, withAlpha, mix, UI_COLORS, animalColor;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      layoutFor = module.layoutFor;
      cellToPixel = module.cellToPixel;
    }, function (module) {
      boardRect = module.boardRect;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      fillGradient = module.fillGradient;
      strokeRound = module.strokeRound;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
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
      var bboxOf = function bboxOf(cells) {
        var width = 0;
        var height = 0;
        for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
          var _step$value = _step.value,
            x = _step$value[0],
            y = _step$value[1];
          if (x + 1 > width) width = x + 1;
          if (y + 1 > height) height = y + 1;
        }
        return {
          width: width,
          height: height
        };
      };
      var BoardView = exports('BoardView', /*#__PURE__*/function () {
        function BoardView(parent, visibleWidth, visibleHeight) {
          this.root = void 0;
          this.graphics = void 0;
          this.overlay = void 0;
          this.art = void 0;
          this.labels = void 0;
          this.visibleHeight = void 0;
          this.layout = {
            originX: 0,
            originY: 0,
            cellSize: 64
          };
          this.signature = '';
          this.visibleHeight = visibleHeight;
          this.root = newLayer('BoardLayer', parent, visibleWidth, visibleHeight);
          this.graphics = addGraphics(this.root);
          this.art = new ArtSpriteLayer(this.root, 'BoardArt', visibleWidth, visibleHeight);
          var overlayNode = newLayer('BoardOverlay', this.root, visibleWidth, visibleHeight);
          this.overlay = addGraphics(overlayNode);
          this.labels = new LabelPool(this.root, visibleHeight);
        }
        var _proto = BoardView.prototype;
        _proto.render = function render(input) {
          var _input$hint, _input$hint2;
          var signature = this.signatureOf(input);
          if (signature === this.signature) return;
          this.signature = signature;
          var g = this.graphics;
          g.clear();
          this.overlay.clear();
          this.art.begin();
          var area = boardRect(input.layout, input.safeTop);
          this.layout = layoutFor(area.x, area.y, area.width, area.height, input.level.rows, input.level.cols);
          var theme = input.palette;
          var layout = this.layout;
          var cellSize = layout.cellSize;
          var level = input.level;
          var labelIndex = 0;

          // 棋盘底板：投影 + 渐变 + 描边
          fillRound(g, _extends({}, area, {
            y: area.y + 14
          }), this.visibleHeight, withAlpha(theme.shadow, 0.18), 255, 36);
          fillRound(g, _extends({}, area, {
            y: area.y + 8
          }), this.visibleHeight, withAlpha(theme.shadow, 0.14), 255, 36);
          fillGradient(g, area, this.visibleHeight, 34, theme.panelTop, theme.panelBottom);
          strokeRound(g, area, this.visibleHeight, theme.border, 255, 34, 1.5, 0.75);

          // 网格凹槽：让棋盘无论 3×3 还是 9×9 都像一块“嵌进去的棋盘”
          var gridRect = {
            x: layout.originX - 14,
            y: layout.originY - 14,
            width: cellSize * level.cols + 28,
            height: cellSize * level.rows + 28
          };
          fillRound(g, gridRect, this.visibleHeight, mix(theme.board, theme.hole, 0.34), 255, 24);
          strokeRound(g, gridRect, this.visibleHeight, withAlpha('#000000', 0.22), 255, 24, 2, 1);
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
                // 洞：深色 + 顶部内阴影
                fillRound(g, inset, this.visibleHeight, theme.hole, 255, 10);
                fillRound(g, {
                  x: inset.x + 4,
                  y: inset.y + 1,
                  width: inset.width - 8,
                  height: 5
                }, this.visibleHeight, withAlpha('#000000', 0.3), 255, 3);
              } else {
                // 可放置格：亮色 + 顶部 1px 高光，低对比也能看出网格
                fillRound(g, inset, this.visibleHeight, theme.cell, 255, 10);
                var pos = bottomLeft(inset.x, inset.y, inset.height, this.visibleHeight);
                g.strokeColor = colorOf(withAlpha('#ffffff', 0.16));
                g.lineWidth = 1.5;
                g.moveTo(pos.x + 9, pos.y + inset.height - 1.5);
                g.lineTo(pos.x + inset.width - 9, pos.y + inset.height - 1.5);
                g.stroke();
              }
            }
          }

          // 提示：先铺半透明底，描边留到最后一层
          if (((_input$hint = input.hint) == null ? void 0 : _input$hint.kind) === 'place') {
            for (var _iterator2 = _createForOfIteratorHelperLoose(input.hint.cells), _step2; !(_step2 = _iterator2()).done;) {
              var _step2$value = _step2.value,
                cx = _step2$value[0],
                cy = _step2$value[1];
              this.highlightCell(cellRectOf(layout, input.hint.anchor[0] + cx, input.hint.anchor[1] + cy), theme.accent);
            }
          } else if (((_input$hint2 = input.hint) == null ? void 0 : _input$hint2.kind) === 'lift') {
            var placement = input.placements.get(input.hint.uid);
            var shape = input.shapeOf(input.hint.uid);
            if (placement && shape) {
              var _shape$rotations$plac;
              var cells = (_shape$rotations$plac = shape.rotations[placement.rotation]) != null ? _shape$rotations$plac : shape.cells;
              for (var _iterator3 = _createForOfIteratorHelperLoose(cells), _step3; !(_step3 = _iterator3()).done;) {
                var _step3$value = _step3.value,
                  _cx = _step3$value[0],
                  _cy = _step3$value[1];
                this.highlightCell(cellRectOf(layout, placement.anchor[0] + _cx, placement.anchor[1] + _cy), theme.accent);
              }
            }
          }

          // 已放置动物（先在地板上落一层投影，再交给贴图层）
          for (var _iterator4 = _createForOfIteratorHelperLoose(input.placements), _step4; !(_step4 = _iterator4()).done;) {
            var _step4$value = _step4.value,
              _uid = _step4$value[0],
              _placement2 = _step4$value[1];
            var _shape3 = input.shapeOf(_uid);
            if (_shape3) {
              var _shape3$rotations$_pl;
              var _cells2 = (_shape3$rotations$_pl = _shape3.rotations[_placement2.rotation]) != null ? _shape3$rotations$_pl : _shape3.cells;
              var bbox = bboxOf(_cells2);
              var anchorPixel = cellToPixel(layout, _placement2.anchor);
              fillRound(g, {
                x: anchorPixel.x + 4,
                y: anchorPixel.y + 8,
                width: bbox.width * cellSize,
                height: bbox.height * cellSize
              }, this.visibleHeight, withAlpha('#000000', 0.2), 255, 16);
            }
            labelIndex += this.drawAnimal(_uid, _placement2.anchor, _placement2.rotation, input, labelIndex, 255, false);
          }

          // 拖拽件 / 吸附预览
          if (input.drag) {
            var _shape = input.shapeOf(input.drag.uid);
            if (_shape) {
              var _shape$rotations$inpu;
              var _cells = (_shape$rotations$inpu = _shape.rotations[input.drag.rotation]) != null ? _shape$rotations$inpu : _shape.cells;
              var dragged = this.dragSpriteRect(input.drag, _cells);
              if (input.drag.anchor) {
                var tint = input.drag.valid ? UI_COLORS.valid : UI_COLORS.invalid;
                for (var _iterator5 = _createForOfIteratorHelperLoose(_cells), _step5; !(_step5 = _iterator5()).done;) {
                  var _step5$value = _step5.value,
                    _cx2 = _step5$value[0],
                    _cy2 = _step5$value[1];
                  var _rect = cellRectOf(layout, input.drag.anchor[0] + _cx2, input.drag.anchor[1] + _cy2);
                  fillRound(g, {
                    x: _rect.x + 2,
                    y: _rect.y + 2,
                    width: _rect.width - 4,
                    height: _rect.height - 4
                  }, this.visibleHeight, tint, 150, 10);
                }
              } else {
                for (var _iterator6 = _createForOfIteratorHelperLoose(_cells), _step6; !(_step6 = _iterator6()).done;) {
                  var _step6$value = _step6.value,
                    _cx3 = _step6$value[0],
                    _cy3 = _step6$value[1];
                  var _rect2 = {
                    x: input.drag.pixel.x + _cx3 * cellSize,
                    y: input.drag.pixel.y + _cy3 * cellSize,
                    width: cellSize,
                    height: cellSize
                  };
                  fillRound(g, _rect2, this.visibleHeight, '#888888', 90, 10);
                }
              }
              labelIndex += this.drawAnimal("drag:" + input.drag.uid, [0, 0], input.drag.rotation, input, labelIndex, input.drag.anchor ? 255 : 170, true, dragged);
            }
          }

          // 提示描边（最上层）
          if (input.hint) {
            if (input.hint.kind === 'place') {
              this.strokeCells(input.hint.cells, input.hint.anchor, theme.accent, 4);
            } else {
              var _placement = input.placements.get(input.hint.uid);
              var _shape2 = input.shapeOf(input.hint.uid);
              if (_placement && _shape2) {
                var _shape2$rotations$_pl;
                this.strokeCells((_shape2$rotations$_pl = _shape2.rotations[_placement.rotation]) != null ? _shape2$rotations$_pl : _shape2.cells, _placement.anchor, theme.accent, 4);
              }
            }
          }
          this.art.end();
          this.labels.hideFrom(labelIndex);
        };
        _proto.signatureOf = function signatureOf(input) {
          var placements = [];
          for (var _iterator7 = _createForOfIteratorHelperLoose(input.placements), _step7; !(_step7 = _iterator7()).done;) {
            var _step7$value = _step7.value,
              _uid2 = _step7$value[0],
              placement = _step7$value[1];
            placements.push(_uid2 + ":" + placement.rotation + ":" + placement.anchor[0] + "," + placement.anchor[1]);
          }
          var drag = input.drag ? input.drag.uid + ":" + input.drag.rotation + ":" + Math.round(input.drag.pixel.x) + "," + Math.round(input.drag.pixel.y) + ":" + (input.drag.anchor ? input.drag.anchor.join(',') : '-') + ":" + (input.drag.valid ? 1 : 0) : '-';
          var hint = input.hint ? input.hint.kind === 'place' ? "place:" + input.hint.uid + ":" + input.hint.anchor.join(',') + ":" + input.hint.cells.length : "lift:" + input.hint.uid : '-';
          var p = input.palette;
          return [input.level.id, input.layout.visibleWidth, input.layout.visibleHeight, input.safeTop, placements.join(';'), drag, hint, p.panelTop, p.panelBottom, p.cell, p.hole, p.accent, p.border, p.shadow].join('|');
        }

        /** 高亮一个格：外扩柔光 + 内层亮底。 */;
        _proto.highlightCell = function highlightCell(rect, color) {
          fillRound(this.graphics, {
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
        _proto.drawAnimal = function drawAnimal(uid, anchor, rotation, input, labelIndex, alpha, isDrag, rectOverride) {
          var _shape$rotations$rota;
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
            this.art.place(uid, rect.x + rect.width / 2, rect.y + rect.height / 2, meta.cols * layout.cellSize, meta.rows * layout.cellSize, rotation, frame, alpha);
            return 0;
          }
          // 回退：色块 + 每格一个 emoji
          var used = 0;
          var base = animalColor(animalId);
          for (var _iterator8 = _createForOfIteratorHelperLoose(cells), _step8; !(_step8 = _iterator8()).done;) {
            var _step8$value = _step8.value,
              cx = _step8$value[0],
              cy = _step8$value[1];
            var cell = cellRectOf(layout, anchor[0] + cx, anchor[1] + cy);
            if (rectOverride) {
              cell.x = rect.x + cx * layout.cellSize;
              cell.y = rect.y + cy * layout.cellSize;
            }
            this.fillRound(cell, base, alpha, 8);
            this.placeEmoji(labelIndex + used, {
              x: cell.x + cell.width * 0.1,
              y: cell.y + cell.height * 0.1,
              width: cell.width * 0.8,
              height: cell.height * 0.8
            }, animalId);
            used += 1;
          }
          return used;
        }

        /** 拖拽件的包围盒（左上角 = drag.pixel，尺寸 = 当前朝向包围盒）。 */;
        _proto.dragSpriteRect = function dragSpriteRect(drag, cells) {
          var bbox = bboxOf(cells);
          return {
            x: drag.pixel.x,
            y: drag.pixel.y,
            width: bbox.width * this.layout.cellSize,
            height: bbox.height * this.layout.cellSize
          };
        };
        _proto.strokeCells = function strokeCells(cells, anchor, color, width) {
          var g = this.overlay;
          g.strokeColor = colorOf(color);
          g.lineWidth = width;
          for (var _iterator9 = _createForOfIteratorHelperLoose(cells), _step9; !(_step9 = _iterator9()).done;) {
            var _step9$value = _step9.value,
              cx = _step9$value[0],
              cy = _step9$value[1];
            var rect = cellRectOf(this.layout, anchor[0] + cx, anchor[1] + cy);
            var pos = bottomLeft(rect.x, rect.y, rect.height, this.visibleHeight);
            g.roundRect(pos.x + 3, pos.y + 3, rect.width - 6, rect.height - 6, 10);
          }
          g.stroke();
        };
        _proto.placeEmoji = function placeEmoji(index, rect, animalId) {
          this.labels.place(index, rect, emojiOf(animalId), {
            fontSize: Math.max(16, Math.round(rect.height * 0.8)),
            visibleHeight: this.visibleHeight
          });
        };
        _proto.fillRound = function fillRound$1(rect, hex, alpha, radius) {
          fillRound(this.graphics, rect, this.visibleHeight, hex, alpha, radius);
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
      var GENERATOR_VERSION = exports('GENERATOR_VERSION', "gen-1.0.0");
      var DATA_VERSION = exports('DATA_VERSION', "1796833357888");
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
      }]);
      var ANIMALS = exports('ANIMALS', [{
        "id": "A01",
        "name": "兔子",
        "shapeId": "S1",
        "firstLevel": 1,
        "emoji": "🐰"
      }, {
        "id": "A02",
        "name": "仓鼠",
        "shapeId": "S1",
        "firstLevel": 3,
        "emoji": "🐹"
      }, {
        "id": "A03",
        "name": "刺猬",
        "shapeId": "S1",
        "firstLevel": 8,
        "emoji": "🦔"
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
        "id": "A13",
        "name": "企鹅",
        "shapeId": "T4",
        "firstLevel": 18,
        "emoji": "🐧"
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
          "bg": "#2f6d4f",
          "board": "#3c8a63",
          "cell": "#4fa377",
          "hole": "#1e4536",
          "text": "#f7f3e3",
          "accent": "#ffd166"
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
        "freeHint": 1,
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
        "mask": ["...", "...", "#.."],
        "animals": [{
          "uid": "L001-01",
          "animalId": "A08"
        }, {
          "uid": "L001-02",
          "animalId": "A06"
        }, {
          "uid": "L001-03",
          "animalId": "A01"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 4.265,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2853197669,
        "solutions": [[{
          "uid": "L001-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L001-02",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L001-03",
          "rotation": 0,
          "anchor": [1, 2]
        }], [{
          "uid": "L001-01",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L001-02",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L001-03",
          "rotation": 0,
          "anchor": [0, 1]
        }]]
      }, {
        "id": "L002",
        "chapter": 1,
        "rows": 3,
        "cols": 3,
        "mask": ["#..", "...", "..."],
        "animals": [{
          "uid": "L002-01",
          "animalId": "A08"
        }, {
          "uid": "L002-02",
          "animalId": "A07"
        }, {
          "uid": "L002-03",
          "animalId": "A01"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 4.265,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 315549058,
        "solutions": [[{
          "uid": "L002-01",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L002-02",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L002-03",
          "rotation": 0,
          "anchor": [2, 2]
        }], [{
          "uid": "L002-01",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L002-02",
          "rotation": 2,
          "anchor": [1, 0]
        }, {
          "uid": "L002-03",
          "rotation": 0,
          "anchor": [2, 2]
        }]]
      }, {
        "id": "L003",
        "chapter": 1,
        "rows": 3,
        "cols": 3,
        "mask": ["...", "...", "..."],
        "animals": [{
          "uid": "L003-01",
          "animalId": "A08"
        }, {
          "uid": "L003-02",
          "animalId": "A06"
        }, {
          "uid": "L003-03",
          "animalId": "A01"
        }, {
          "uid": "L003-04",
          "animalId": "A01"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 1.868,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2399151627,
        "solutions": [[{
          "uid": "L003-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L003-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L003-03",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L003-04",
          "rotation": 0,
          "anchor": [2, 1]
        }]]
      }, {
        "id": "L004",
        "chapter": 1,
        "rows": 3,
        "cols": 3,
        "mask": ["...", "...", "..."],
        "animals": [{
          "uid": "L004-01",
          "animalId": "A08"
        }, {
          "uid": "L004-02",
          "animalId": "A06"
        }, {
          "uid": "L004-03",
          "animalId": "A02"
        }, {
          "uid": "L004-04",
          "animalId": "A02"
        }],
        "timeLimit": 18,
        "parTime": 10,
        "difficulty": 1.868,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2051885514,
        "solutions": [[{
          "uid": "L004-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L004-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L004-03",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L004-04",
          "rotation": 0,
          "anchor": [2, 1]
        }]]
      }, {
        "id": "L005",
        "chapter": 1,
        "rows": 4,
        "cols": 3,
        "mask": ["...", "...", "...", ".##"],
        "animals": [{
          "uid": "L005-01",
          "animalId": "A10"
        }, {
          "uid": "L005-02",
          "animalId": "A06"
        }, {
          "uid": "L005-03",
          "animalId": "A04"
        }, {
          "uid": "L005-04",
          "animalId": "A02"
        }],
        "timeLimit": 20,
        "parTime": 11,
        "difficulty": 3.559,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3753085250,
        "solutions": [[{
          "uid": "L005-01",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L005-02",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L005-03",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L005-04",
          "rotation": 0,
          "anchor": [2, 2]
        }]]
      }, {
        "id": "L006",
        "chapter": 1,
        "rows": 4,
        "cols": 3,
        "mask": ["..#", "...", "...", "#.."],
        "animals": [{
          "uid": "L006-01",
          "animalId": "A06"
        }, {
          "uid": "L006-02",
          "animalId": "A06"
        }, {
          "uid": "L006-03",
          "animalId": "A04"
        }, {
          "uid": "L006-04",
          "animalId": "A01"
        }, {
          "uid": "L006-05",
          "animalId": "A01"
        }],
        "timeLimit": 20,
        "parTime": 11,
        "difficulty": 2.56,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 1991418086,
        "solutions": [[{
          "uid": "L006-01",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L006-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L006-03",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L006-04",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L006-05",
          "rotation": 0,
          "anchor": [2, 3]
        }]]
      }, {
        "id": "L007",
        "chapter": 1,
        "rows": 3,
        "cols": 4,
        "mask": ["....", ".#..", "...."],
        "animals": [{
          "uid": "L007-01",
          "animalId": "A10"
        }, {
          "uid": "L007-02",
          "animalId": "A06"
        }, {
          "uid": "L007-03",
          "animalId": "A04"
        }, {
          "uid": "L007-04",
          "animalId": "A01"
        }, {
          "uid": "L007-05",
          "animalId": "A02"
        }],
        "timeLimit": 22,
        "parTime": 12,
        "difficulty": 2.356,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 644396005,
        "solutions": [[{
          "uid": "L007-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L007-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L007-03",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L007-04",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L007-05",
          "rotation": 0,
          "anchor": [3, 2]
        }]]
      }, {
        "id": "L008",
        "chapter": 1,
        "rows": 3,
        "cols": 4,
        "mask": ["...#", "....", "...."],
        "animals": [{
          "uid": "L008-01",
          "animalId": "A08"
        }, {
          "uid": "L008-02",
          "animalId": "A07"
        }, {
          "uid": "L008-03",
          "animalId": "A04"
        }, {
          "uid": "L008-04",
          "animalId": "A01"
        }, {
          "uid": "L008-05",
          "animalId": "A01"
        }],
        "timeLimit": 22,
        "parTime": 12,
        "difficulty": 2.256,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 1459727958,
        "solutions": [[{
          "uid": "L008-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L008-02",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L008-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L008-04",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L008-05",
          "rotation": 0,
          "anchor": [3, 2]
        }]]
      }, {
        "id": "L009",
        "chapter": 1,
        "rows": 3,
        "cols": 4,
        "mask": ["....", "....", "...."],
        "animals": [{
          "uid": "L009-01",
          "animalId": "A08"
        }, {
          "uid": "L009-02",
          "animalId": "A07"
        }, {
          "uid": "L009-03",
          "animalId": "A04"
        }, {
          "uid": "L009-04",
          "animalId": "A01"
        }, {
          "uid": "L009-05",
          "animalId": "A02"
        }, {
          "uid": "L009-06",
          "animalId": "A03"
        }],
        "timeLimit": 23,
        "parTime": 13,
        "difficulty": 1.925,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 247053517,
        "solutions": [[{
          "uid": "L009-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L009-04",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L009-02",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L009-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L009-05",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L009-06",
          "rotation": 0,
          "anchor": [3, 1]
        }]]
      }, {
        "id": "L010",
        "chapter": 1,
        "rows": 4,
        "cols": 3,
        "mask": ["...", "...", "...", "..."],
        "animals": [{
          "uid": "L010-01",
          "animalId": "A06"
        }, {
          "uid": "L010-02",
          "animalId": "A07"
        }, {
          "uid": "L010-03",
          "animalId": "A04"
        }, {
          "uid": "L010-04",
          "animalId": "A04"
        }, {
          "uid": "L010-05",
          "animalId": "A01"
        }, {
          "uid": "L010-06",
          "animalId": "A03"
        }],
        "timeLimit": 23,
        "parTime": 13,
        "difficulty": 2.033,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 181704215,
        "solutions": [[{
          "uid": "L010-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L010-05",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L010-06",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L010-03",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L010-02",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L010-04",
          "rotation": 1,
          "anchor": [2, 1]
        }]]
      }, {
        "id": "L011",
        "chapter": 2,
        "rows": 4,
        "cols": 4,
        "mask": ["....", "....", "....", "...."],
        "animals": [{
          "uid": "L011-01",
          "animalId": "A10"
        }, {
          "uid": "L011-02",
          "animalId": "A07"
        }, {
          "uid": "L011-03",
          "animalId": "A04"
        }, {
          "uid": "L011-04",
          "animalId": "A04"
        }, {
          "uid": "L011-05",
          "animalId": "A04"
        }, {
          "uid": "L011-06",
          "animalId": "A01"
        }, {
          "uid": "L011-07",
          "animalId": "A02"
        }, {
          "uid": "L011-08",
          "animalId": "A03"
        }],
        "timeLimit": 29,
        "parTime": 16,
        "difficulty": 2.325,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2955641654,
        "solutions": [[{
          "uid": "L011-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L011-06",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L011-07",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L011-08",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L011-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L011-02",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L011-04",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L011-05",
          "rotation": 1,
          "anchor": [3, 1]
        }]]
      }, {
        "id": "L012",
        "chapter": 2,
        "rows": 4,
        "cols": 5,
        "mask": [".....", "#.#..", "..#..", "....."],
        "animals": [{
          "uid": "L012-01",
          "animalId": "A08"
        }, {
          "uid": "L012-02",
          "animalId": "A10"
        }, {
          "uid": "L012-03",
          "animalId": "A07"
        }, {
          "uid": "L012-04",
          "animalId": "A04"
        }, {
          "uid": "L012-05",
          "animalId": "A01"
        }, {
          "uid": "L012-06",
          "animalId": "A01"
        }, {
          "uid": "L012-07",
          "animalId": "A02"
        }, {
          "uid": "L012-08",
          "animalId": "A03"
        }],
        "timeLimit": 31,
        "parTime": 17,
        "difficulty": 3.419,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 934800493,
        "solutions": [[{
          "uid": "L012-01",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L012-02",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L012-03",
          "rotation": 1,
          "anchor": [1, 0]
        }, {
          "uid": "L012-04",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L012-05",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L012-06",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L012-07",
          "rotation": 0,
          "anchor": [4, 2]
        }, {
          "uid": "L012-08",
          "rotation": 0,
          "anchor": [4, 3]
        }]]
      }, {
        "id": "L013",
        "chapter": 2,
        "rows": 5,
        "cols": 4,
        "mask": ["....", "....", "#...", "##..", "...."],
        "animals": [{
          "uid": "L013-01",
          "animalId": "A08"
        }, {
          "uid": "L013-02",
          "animalId": "A06"
        }, {
          "uid": "L013-03",
          "animalId": "A07"
        }, {
          "uid": "L013-04",
          "animalId": "A04"
        }, {
          "uid": "L013-05",
          "animalId": "A04"
        }, {
          "uid": "L013-06",
          "animalId": "A01"
        }, {
          "uid": "L013-07",
          "animalId": "A02"
        }, {
          "uid": "L013-08",
          "animalId": "A03"
        }],
        "timeLimit": 31,
        "parTime": 17,
        "difficulty": 3.421,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 1162964516,
        "solutions": [[{
          "uid": "L013-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L013-02",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L013-03",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L013-04",
          "rotation": 0,
          "anchor": [2, 3]
        }, {
          "uid": "L013-05",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L013-06",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L013-07",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L013-08",
          "rotation": 0,
          "anchor": [3, 4]
        }]]
      }, {
        "id": "L014",
        "chapter": 2,
        "rows": 5,
        "cols": 4,
        "mask": ["....", "...#", ".#..", "....", "...."],
        "animals": [{
          "uid": "L014-01",
          "animalId": "A09"
        }, {
          "uid": "L014-02",
          "animalId": "A09"
        }, {
          "uid": "L014-03",
          "animalId": "A07"
        }, {
          "uid": "L014-04",
          "animalId": "A04"
        }, {
          "uid": "L014-05",
          "animalId": "A04"
        }, {
          "uid": "L014-06",
          "animalId": "A02"
        }, {
          "uid": "L014-07",
          "animalId": "A02"
        }, {
          "uid": "L014-08",
          "animalId": "A03"
        }],
        "timeLimit": 32,
        "parTime": 18,
        "difficulty": 3.821,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 1431799628,
        "solutions": [[{
          "uid": "L014-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L014-02",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L014-03",
          "rotation": 3,
          "anchor": [2, 3]
        }, {
          "uid": "L014-04",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L014-05",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L014-06",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L014-07",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L014-08",
          "rotation": 0,
          "anchor": [2, 1]
        }]]
      }, {
        "id": "L015",
        "chapter": 2,
        "rows": 5,
        "cols": 4,
        "mask": ["....", "....", "..#.", "....", "...."],
        "animals": [{
          "uid": "L015-01",
          "animalId": "A08"
        }, {
          "uid": "L015-02",
          "animalId": "A09"
        }, {
          "uid": "L015-03",
          "animalId": "A09"
        }, {
          "uid": "L015-04",
          "animalId": "A07"
        }, {
          "uid": "L015-05",
          "animalId": "A02"
        }, {
          "uid": "L015-06",
          "animalId": "A02"
        }, {
          "uid": "L015-07",
          "animalId": "A03"
        }, {
          "uid": "L015-08",
          "animalId": "A03"
        }],
        "timeLimit": 34,
        "parTime": 19,
        "difficulty": 3.905,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3046456043,
        "solutions": [[{
          "uid": "L015-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L015-02",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L015-03",
          "rotation": 1,
          "anchor": [2, 0]
        }, {
          "uid": "L015-04",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L015-05",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L015-06",
          "rotation": 0,
          "anchor": [3, 3]
        }, {
          "uid": "L015-07",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L015-08",
          "rotation": 0,
          "anchor": [3, 4]
        }]]
      }, {
        "id": "L016",
        "chapter": 2,
        "rows": 4,
        "cols": 5,
        "mask": [".....", ".....", ".....", "....."],
        "animals": [{
          "uid": "L016-01",
          "animalId": "A08"
        }, {
          "uid": "L016-02",
          "animalId": "A11"
        }, {
          "uid": "L016-03",
          "animalId": "A12"
        }, {
          "uid": "L016-04",
          "animalId": "A07"
        }, {
          "uid": "L016-05",
          "animalId": "A01"
        }, {
          "uid": "L016-06",
          "animalId": "A02"
        }, {
          "uid": "L016-07",
          "animalId": "A02"
        }, {
          "uid": "L016-08",
          "animalId": "A02"
        }, {
          "uid": "L016-09",
          "animalId": "A03"
        }],
        "timeLimit": 36,
        "parTime": 20,
        "difficulty": 3.476,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3626916308,
        "solutions": [[{
          "uid": "L016-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L016-05",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L016-06",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L016-07",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L016-08",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L016-02",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L016-03",
          "rotation": 2,
          "anchor": [2, 2]
        }, {
          "uid": "L016-04",
          "rotation": 2,
          "anchor": [3, 1]
        }, {
          "uid": "L016-09",
          "rotation": 0,
          "anchor": [1, 3]
        }]]
      }, {
        "id": "L017",
        "chapter": 2,
        "rows": 4,
        "cols": 5,
        "mask": [".....", ".....", ".....", "....."],
        "animals": [{
          "uid": "L017-01",
          "animalId": "A10"
        }, {
          "uid": "L017-02",
          "animalId": "A12"
        }, {
          "uid": "L017-03",
          "animalId": "A12"
        }, {
          "uid": "L017-04",
          "animalId": "A04"
        }, {
          "uid": "L017-05",
          "animalId": "A04"
        }, {
          "uid": "L017-06",
          "animalId": "A01"
        }, {
          "uid": "L017-07",
          "animalId": "A02"
        }, {
          "uid": "L017-08",
          "animalId": "A02"
        }, {
          "uid": "L017-09",
          "animalId": "A03"
        }],
        "timeLimit": 36,
        "parTime": 20,
        "difficulty": 3.651,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2528277441,
        "solutions": [[{
          "uid": "L017-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L017-06",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L017-07",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L017-08",
          "rotation": 0,
          "anchor": [1, 1]
        }, {
          "uid": "L017-09",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L017-02",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L017-03",
          "rotation": 2,
          "anchor": [1, 2]
        }, {
          "uid": "L017-04",
          "rotation": 1,
          "anchor": [0, 2]
        }, {
          "uid": "L017-05",
          "rotation": 1,
          "anchor": [4, 2]
        }]]
      }, {
        "id": "L018",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".....", "...##", "#....", ".....", ".#..."],
        "animals": [{
          "uid": "L018-01",
          "animalId": "A08"
        }, {
          "uid": "L018-02",
          "animalId": "A10"
        }, {
          "uid": "L018-03",
          "animalId": "A06"
        }, {
          "uid": "L018-04",
          "animalId": "A07"
        }, {
          "uid": "L018-05",
          "animalId": "A04"
        }, {
          "uid": "L018-06",
          "animalId": "A04"
        }, {
          "uid": "L018-07",
          "animalId": "A01"
        }, {
          "uid": "L018-08",
          "animalId": "A02"
        }, {
          "uid": "L018-09",
          "animalId": "A02"
        }],
        "timeLimit": 38,
        "parTime": 21,
        "difficulty": 4.112,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3374396999,
        "solutions": [[{
          "uid": "L018-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L018-02",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L018-03",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L018-04",
          "rotation": 0,
          "anchor": [2, 3]
        }, {
          "uid": "L018-05",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L018-06",
          "rotation": 0,
          "anchor": [3, 3]
        }, {
          "uid": "L018-07",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L018-08",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L018-09",
          "rotation": 0,
          "anchor": [4, 4]
        }]]
      }, {
        "id": "L019",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".....", "....#", ".....", ".....", "##..."],
        "animals": [{
          "uid": "L019-01",
          "animalId": "A09"
        }, {
          "uid": "L019-02",
          "animalId": "A13"
        }, {
          "uid": "L019-03",
          "animalId": "A06"
        }, {
          "uid": "L019-04",
          "animalId": "A07"
        }, {
          "uid": "L019-05",
          "animalId": "A04"
        }, {
          "uid": "L019-06",
          "animalId": "A04"
        }, {
          "uid": "L019-07",
          "animalId": "A04"
        }, {
          "uid": "L019-08",
          "animalId": "A02"
        }, {
          "uid": "L019-09",
          "animalId": "A03"
        }],
        "timeLimit": 40,
        "parTime": 22,
        "difficulty": 4.634,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2305865998,
        "solutions": [[{
          "uid": "L019-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L019-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L019-02",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L019-04",
          "rotation": 2,
          "anchor": [2, 1]
        }, {
          "uid": "L019-05",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L019-06",
          "rotation": 0,
          "anchor": [3, 4]
        }, {
          "uid": "L019-07",
          "rotation": 1,
          "anchor": [4, 2]
        }, {
          "uid": "L019-08",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L019-09",
          "rotation": 0,
          "anchor": [0, 3]
        }]]
      }, {
        "id": "L020",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": ["#....", ".....", "....#", ".....", "....."],
        "animals": [{
          "uid": "L020-01",
          "animalId": "A10"
        }, {
          "uid": "L020-02",
          "animalId": "A10"
        }, {
          "uid": "L020-03",
          "animalId": "A11"
        }, {
          "uid": "L020-04",
          "animalId": "A13"
        }, {
          "uid": "L020-05",
          "animalId": "A04"
        }, {
          "uid": "L020-06",
          "animalId": "A04"
        }, {
          "uid": "L020-07",
          "animalId": "A02"
        }, {
          "uid": "L020-08",
          "animalId": "A03"
        }, {
          "uid": "L020-09",
          "animalId": "A03"
        }],
        "timeLimit": 41,
        "parTime": 23,
        "difficulty": 4.338,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 702676844,
        "solutions": [[{
          "uid": "L020-01",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L020-02",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L020-07",
          "rotation": 0,
          "anchor": [4, 1]
        }, {
          "uid": "L020-08",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L020-09",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L020-03",
          "rotation": 0,
          "anchor": [1, 2]
        }, {
          "uid": "L020-04",
          "rotation": 1,
          "anchor": [2, 2]
        }, {
          "uid": "L020-05",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L020-06",
          "rotation": 1,
          "anchor": [4, 3]
        }]]
      }, {
        "id": "L021",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".....", "....#", ".....", "#....", "....."],
        "animals": [{
          "uid": "L021-01",
          "animalId": "A08"
        }, {
          "uid": "L021-02",
          "animalId": "A11"
        }, {
          "uid": "L021-03",
          "animalId": "A11"
        }, {
          "uid": "L021-04",
          "animalId": "A07"
        }, {
          "uid": "L021-05",
          "animalId": "A07"
        }, {
          "uid": "L021-06",
          "animalId": "A04"
        }, {
          "uid": "L021-07",
          "animalId": "A01"
        }, {
          "uid": "L021-08",
          "animalId": "A02"
        }, {
          "uid": "L021-09",
          "animalId": "A03"
        }],
        "timeLimit": 41,
        "parTime": 23,
        "difficulty": 4.625,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2255053003,
        "solutions": [[{
          "uid": "L021-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L021-07",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L021-08",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L021-09",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L021-02",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L021-03",
          "rotation": 3,
          "anchor": [2, 3]
        }, {
          "uid": "L021-04",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L021-05",
          "rotation": 2,
          "anchor": [0, 2]
        }, {
          "uid": "L021-06",
          "rotation": 0,
          "anchor": [0, 4]
        }]]
      }, {
        "id": "L022",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".....", "...#.", ".....", ".....", "....."],
        "animals": [{
          "uid": "L022-01",
          "animalId": "A09"
        }, {
          "uid": "L022-02",
          "animalId": "A10"
        }, {
          "uid": "L022-03",
          "animalId": "A10"
        }, {
          "uid": "L022-04",
          "animalId": "A06"
        }, {
          "uid": "L022-05",
          "animalId": "A06"
        }, {
          "uid": "L022-06",
          "animalId": "A07"
        }, {
          "uid": "L022-07",
          "animalId": "A01"
        }, {
          "uid": "L022-08",
          "animalId": "A02"
        }, {
          "uid": "L022-09",
          "animalId": "A03"
        }],
        "timeLimit": 43,
        "parTime": 24,
        "difficulty": 4.543,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2107581910,
        "solutions": [[{
          "uid": "L022-02",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L022-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L022-01",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L022-04",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L022-05",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L022-06",
          "rotation": 3,
          "anchor": [3, 2]
        }, {
          "uid": "L022-07",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L022-08",
          "rotation": 0,
          "anchor": [4, 1]
        }, {
          "uid": "L022-09",
          "rotation": 0,
          "anchor": [0, 3]
        }]]
      }, {
        "id": "L023",
        "chapter": 2,
        "rows": 5,
        "cols": 5,
        "mask": [".....", ".....", ".....", ".....", "....."],
        "animals": [{
          "uid": "L023-01",
          "animalId": "A10"
        }, {
          "uid": "L023-02",
          "animalId": "A10"
        }, {
          "uid": "L023-03",
          "animalId": "A10"
        }, {
          "uid": "L023-04",
          "animalId": "A11"
        }, {
          "uid": "L023-05",
          "animalId": "A11"
        }, {
          "uid": "L023-06",
          "animalId": "A04"
        }, {
          "uid": "L023-07",
          "animalId": "A01"
        }, {
          "uid": "L023-08",
          "animalId": "A02"
        }, {
          "uid": "L023-09",
          "animalId": "A02"
        }],
        "timeLimit": 45,
        "parTime": 25,
        "difficulty": 3.975,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3515515393,
        "solutions": [[{
          "uid": "L023-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L023-02",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L023-03",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L023-04",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L023-05",
          "rotation": 3,
          "anchor": [1, 3]
        }, {
          "uid": "L023-06",
          "rotation": 1,
          "anchor": [4, 0]
        }, {
          "uid": "L023-07",
          "rotation": 0,
          "anchor": [4, 2]
        }, {
          "uid": "L023-08",
          "rotation": 0,
          "anchor": [4, 3]
        }, {
          "uid": "L023-09",
          "rotation": 0,
          "anchor": [4, 4]
        }]]
      }, {
        "id": "L024",
        "chapter": 2,
        "rows": 5,
        "cols": 6,
        "mask": ["......", ".....#", "..#..#", "......", "...#.."],
        "animals": [{
          "uid": "L024-01",
          "animalId": "A11"
        }, {
          "uid": "L024-02",
          "animalId": "A12"
        }, {
          "uid": "L024-03",
          "animalId": "A06"
        }, {
          "uid": "L024-04",
          "animalId": "A06"
        }, {
          "uid": "L024-05",
          "animalId": "A06"
        }, {
          "uid": "L024-06",
          "animalId": "A06"
        }, {
          "uid": "L024-07",
          "animalId": "A07"
        }, {
          "uid": "L024-08",
          "animalId": "A04"
        }, {
          "uid": "L024-09",
          "animalId": "A02"
        }],
        "timeLimit": 45,
        "parTime": 25,
        "difficulty": 5.926,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3399504437,
        "solutions": [[{
          "uid": "L024-03",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L024-04",
          "rotation": 0,
          "anchor": [3, 0]
        }, {
          "uid": "L024-05",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L024-06",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L024-01",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L024-02",
          "rotation": 2,
          "anchor": [0, 2]
        }, {
          "uid": "L024-07",
          "rotation": 3,
          "anchor": [4, 3]
        }, {
          "uid": "L024-08",
          "rotation": 1,
          "anchor": [4, 1]
        }, {
          "uid": "L024-09",
          "rotation": 0,
          "anchor": [0, 2]
        }]]
      }, {
        "id": "L025",
        "chapter": 2,
        "rows": 5,
        "cols": 6,
        "mask": ["....#.", "#.....", "......", "......", ".#.#.."],
        "animals": [{
          "uid": "L025-01",
          "animalId": "A09"
        }, {
          "uid": "L025-02",
          "animalId": "A10"
        }, {
          "uid": "L025-03",
          "animalId": "A13"
        }, {
          "uid": "L025-04",
          "animalId": "A06"
        }, {
          "uid": "L025-05",
          "animalId": "A06"
        }, {
          "uid": "L025-06",
          "animalId": "A07"
        }, {
          "uid": "L025-07",
          "animalId": "A04"
        }, {
          "uid": "L025-08",
          "animalId": "A04"
        }, {
          "uid": "L025-09",
          "animalId": "A01"
        }],
        "timeLimit": 45,
        "parTime": 25,
        "difficulty": 5.832,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 1441356865,
        "solutions": [[{
          "uid": "L025-02",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L025-01",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L025-04",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L025-05",
          "rotation": 0,
          "anchor": [2, 2]
        }, {
          "uid": "L025-03",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L025-06",
          "rotation": 0,
          "anchor": [4, 3]
        }, {
          "uid": "L025-07",
          "rotation": 1,
          "anchor": [5, 2]
        }, {
          "uid": "L025-08",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L025-09",
          "rotation": 0,
          "anchor": [5, 0]
        }]]
      }, {
        "id": "L026",
        "chapter": 2,
        "rows": 5,
        "cols": 6,
        "mask": ["...#..", ".#.#..", "......", "......", "......"],
        "animals": [{
          "uid": "L026-01",
          "animalId": "A08"
        }, {
          "uid": "L026-02",
          "animalId": "A08"
        }, {
          "uid": "L026-03",
          "animalId": "A11"
        }, {
          "uid": "L026-04",
          "animalId": "A06"
        }, {
          "uid": "L026-05",
          "animalId": "A07"
        }, {
          "uid": "L026-06",
          "animalId": "A04"
        }, {
          "uid": "L026-07",
          "animalId": "A04"
        }, {
          "uid": "L026-08",
          "animalId": "A04"
        }, {
          "uid": "L026-09",
          "animalId": "A04"
        }, {
          "uid": "L026-10",
          "animalId": "A01"
        }],
        "timeLimit": 47,
        "parTime": 26,
        "difficulty": 4.68,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 2449024893,
        "solutions": [[{
          "uid": "L026-01",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L026-02",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L026-04",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L026-10",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L026-03",
          "rotation": 0,
          "anchor": [2, 1]
        }, {
          "uid": "L026-05",
          "rotation": 0,
          "anchor": [4, 3]
        }, {
          "uid": "L026-06",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L026-07",
          "rotation": 0,
          "anchor": [0, 4]
        }, {
          "uid": "L026-08",
          "rotation": 0,
          "anchor": [2, 4]
        }, {
          "uid": "L026-09",
          "rotation": 1,
          "anchor": [5, 2]
        }]]
      }, {
        "id": "L027",
        "chapter": 2,
        "rows": 5,
        "cols": 6,
        "mask": ["......", "......", "....#.", "......", "....#."],
        "animals": [{
          "uid": "L027-01",
          "animalId": "A08"
        }, {
          "uid": "L027-02",
          "animalId": "A09"
        }, {
          "uid": "L027-03",
          "animalId": "A11"
        }, {
          "uid": "L027-04",
          "animalId": "A06"
        }, {
          "uid": "L027-05",
          "animalId": "A06"
        }, {
          "uid": "L027-06",
          "animalId": "A06"
        }, {
          "uid": "L027-07",
          "animalId": "A07"
        }, {
          "uid": "L027-08",
          "animalId": "A04"
        }, {
          "uid": "L027-09",
          "animalId": "A01"
        }, {
          "uid": "L027-10",
          "animalId": "A03"
        }],
        "timeLimit": 49,
        "parTime": 27,
        "difficulty": 5.555,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 59006735,
        "solutions": [[{
          "uid": "L027-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L027-02",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L027-04",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L027-03",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L027-05",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L027-06",
          "rotation": 1,
          "anchor": [5, 0]
        }, {
          "uid": "L027-07",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L027-08",
          "rotation": 1,
          "anchor": [5, 3]
        }, {
          "uid": "L027-09",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L027-10",
          "rotation": 0,
          "anchor": [4, 1]
        }]]
      }, {
        "id": "L028",
        "chapter": 2,
        "rows": 5,
        "cols": 6,
        "mask": ["......", "......", "......", "......", "...#.."],
        "animals": [{
          "uid": "L028-01",
          "animalId": "A09"
        }, {
          "uid": "L028-02",
          "animalId": "A10"
        }, {
          "uid": "L028-03",
          "animalId": "A10"
        }, {
          "uid": "L028-04",
          "animalId": "A11"
        }, {
          "uid": "L028-05",
          "animalId": "A13"
        }, {
          "uid": "L028-06",
          "animalId": "A06"
        }, {
          "uid": "L028-07",
          "animalId": "A04"
        }, {
          "uid": "L028-08",
          "animalId": "A04"
        }, {
          "uid": "L028-09",
          "animalId": "A03"
        }, {
          "uid": "L028-10",
          "animalId": "A03"
        }],
        "timeLimit": 50,
        "parTime": 28,
        "difficulty": 5.195,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 3941602404,
        "solutions": [[{
          "uid": "L028-02",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L028-03",
          "rotation": 0,
          "anchor": [0, 1]
        }, {
          "uid": "L028-01",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L028-06",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L028-04",
          "rotation": 1,
          "anchor": [0, 3]
        }, {
          "uid": "L028-05",
          "rotation": 0,
          "anchor": [3, 3]
        }, {
          "uid": "L028-07",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L028-08",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L028-09",
          "rotation": 0,
          "anchor": [5, 2]
        }, {
          "uid": "L028-10",
          "rotation": 0,
          "anchor": [5, 4]
        }]]
      }, {
        "id": "L029",
        "chapter": 2,
        "rows": 6,
        "cols": 5,
        "mask": [".....", ".....", ".....", ".....", ".....", "....#"],
        "animals": [{
          "uid": "L029-01",
          "animalId": "A08"
        }, {
          "uid": "L029-02",
          "animalId": "A09"
        }, {
          "uid": "L029-03",
          "animalId": "A11"
        }, {
          "uid": "L029-04",
          "animalId": "A13"
        }, {
          "uid": "L029-05",
          "animalId": "A06"
        }, {
          "uid": "L029-06",
          "animalId": "A06"
        }, {
          "uid": "L029-07",
          "animalId": "A04"
        }, {
          "uid": "L029-08",
          "animalId": "A04"
        }, {
          "uid": "L029-09",
          "animalId": "A04"
        }, {
          "uid": "L029-10",
          "animalId": "A03"
        }],
        "timeLimit": 50,
        "parTime": 28,
        "difficulty": 7.15,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 613295521,
        "solutions": [[{
          "uid": "L029-01",
          "rotation": 0,
          "anchor": [0, 0]
        }, {
          "uid": "L029-02",
          "rotation": 0,
          "anchor": [2, 0]
        }, {
          "uid": "L029-05",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L029-06",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L029-04",
          "rotation": 1,
          "anchor": [3, 1]
        }, {
          "uid": "L029-03",
          "rotation": 0,
          "anchor": [0, 3]
        }, {
          "uid": "L029-07",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L029-08",
          "rotation": 0,
          "anchor": [3, 4]
        }, {
          "uid": "L029-09",
          "rotation": 0,
          "anchor": [2, 5]
        }, {
          "uid": "L029-10",
          "rotation": 0,
          "anchor": [2, 0]
        }]]
      }, {
        "id": "L030",
        "chapter": 2,
        "rows": 5,
        "cols": 6,
        "mask": ["......", "......", "......", "......", "......"],
        "animals": [{
          "uid": "L030-01",
          "animalId": "A09"
        }, {
          "uid": "L030-02",
          "animalId": "A11"
        }, {
          "uid": "L030-03",
          "animalId": "A12"
        }, {
          "uid": "L030-04",
          "animalId": "A06"
        }, {
          "uid": "L030-05",
          "animalId": "A06"
        }, {
          "uid": "L030-06",
          "animalId": "A06"
        }, {
          "uid": "L030-07",
          "animalId": "A07"
        }, {
          "uid": "L030-08",
          "animalId": "A04"
        }, {
          "uid": "L030-09",
          "animalId": "A04"
        }, {
          "uid": "L030-10",
          "animalId": "A04"
        }],
        "timeLimit": 52,
        "parTime": 29,
        "difficulty": 5.415,
        "difficultyReviewed": false,
        "generatorVersion": "gen-1.0.0",
        "seed": 988379861,
        "solutions": [[{
          "uid": "L030-01",
          "rotation": 0,
          "anchor": [1, 0]
        }, {
          "uid": "L030-04",
          "rotation": 0,
          "anchor": [3, 1]
        }, {
          "uid": "L030-05",
          "rotation": 0,
          "anchor": [0, 2]
        }, {
          "uid": "L030-06",
          "rotation": 0,
          "anchor": [1, 3]
        }, {
          "uid": "L030-03",
          "rotation": 0,
          "anchor": [3, 2]
        }, {
          "uid": "L030-02",
          "rotation": 3,
          "anchor": [3, 3]
        }, {
          "uid": "L030-07",
          "rotation": 1,
          "anchor": [0, 0]
        }, {
          "uid": "L030-08",
          "rotation": 0,
          "anchor": [4, 0]
        }, {
          "uid": "L030-09",
          "rotation": 0,
          "anchor": [1, 4]
        }, {
          "uid": "L030-10",
          "rotation": 1,
          "anchor": [0, 3]
        }]]
      }]);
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
      var FREE_HINT = exports('FREE_HINT', 1);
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
      var MAX_CELL_PX = exports('MAX_CELL_PX', 96);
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

      /** 关卡解锁：通关第 N 关解锁第 N+1 关（§4.6）。 */
      function isLevelUnlocked(save, levelId, allLevelIds) {
        var _save$progress$previo;
        var index = allLevelIds.indexOf(levelId);
        if (index <= 0) return true;
        var previousId = allLevelIds[index - 1];
        return previousId ? ((_save$progress$previo = save.progress[previousId]) == null ? void 0 : _save$progress$previo.cleared) === true : true;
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

System.register("chunks:///_virtual/GameEntry.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './constants.ts', './config.ts', './bundled.generated.ts', './gameState.ts', './index.ts', './layout.ts', './BoardView.ts', './animalArt.ts', './TrayView.ts', './HudView.ts', './ScreenView.ts', './LevelEditorView.ts', './inputController.ts', './nodes.ts', './style.ts', './theme.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _asyncToGenerator, _regeneratorRuntime, cclegacy, _decorator, view, Node, UITransform, Component, DESIGN_WIDTH, DESIGN_HEIGHT, SETTLE_DELAY_MS, HINT_DURATION_MS, t, ANIMAL_BY_ID, SHAPES, ANIMALS, LEVELS, SKINS, ADS, ECONOMY, GameState, createPlatform, DEV_ENV, layoutFor, boardRect, trayRect, BoardView, setEmojiResolver, loadAnimalArt, TrayView, HudView, ScreenView, LevelEditorView, InputController, newLayer, addGraphics, fillGradient, colorOf, themeFromPalette, darken, lighten, withAlpha;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _asyncToGenerator = module.asyncToGenerator;
      _regeneratorRuntime = module.regeneratorRuntime;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      view = module.view;
      Node = module.Node;
      UITransform = module.UITransform;
      Component = module.Component;
    }, function (module) {
      DESIGN_WIDTH = module.DESIGN_WIDTH;
      DESIGN_HEIGHT = module.DESIGN_HEIGHT;
      SETTLE_DELAY_MS = module.SETTLE_DELAY_MS;
      HINT_DURATION_MS = module.HINT_DURATION_MS;
    }, function (module) {
      t = module.t;
      ANIMAL_BY_ID = module.ANIMAL_BY_ID;
    }, function (module) {
      SHAPES = module.SHAPES;
      ANIMALS = module.ANIMALS;
      LEVELS = module.LEVELS;
      SKINS = module.SKINS;
      ADS = module.ADS;
      ECONOMY = module.ECONOMY;
    }, function (module) {
      GameState = module.GameState;
    }, function (module) {
      createPlatform = module.createPlatform;
      DEV_ENV = module.DEV_ENV;
    }, function (module) {
      layoutFor = module.layoutFor;
      boardRect = module.boardRect;
      trayRect = module.trayRect;
    }, function (module) {
      BoardView = module.BoardView;
      setEmojiResolver = module.setEmojiResolver;
    }, function (module) {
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
      var PLATFORM_NAME = detectPlatformName();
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
          /** 设计分辨率 → 实际可见区域的等比缩放（不依赖项目设置，960×640 也能玩）。 */
          _this.scale = 1;
          _this.viewWidth = DESIGN_WIDTH;
          _this.viewHeight = DESIGN_HEIGHT;
          _this.root = void 0;
          _this.bg = void 0;
          _this.board = void 0;
          _this.tray = void 0;
          _this.hud = void 0;
          _this.screens = void 0;
          _this.editor = null;
          _this.input = void 0;
          _this.elapsedMs = 0;
          _this.pressedHit = null;
          _this.draggingLifted = false;
          _this.hint = null;
          _this.hintUntil = 0;
          _this.toast = null;
          _this.toastUntil = 0;
          _this.adsBusy = false;
          _this.resultShownAt = 0;
          /** 结算是否已被观察到（gs.screen 会在结算瞬间就变成 Result，需要自己打时间戳）。 */
          _this.seenResult = false;
          _this.trayPage = 0;
          _this.booted = false;
          _this.bgSignature = '';
          /** Home 上的体力/广告倒计时每秒刷新一次的节流点。 */
          _this.homeTickAt = 0;
          return _this;
        }
        var _proto = GameEntry.prototype;
        _proto.onLoad = function onLoad() {
          var _this2 = this;
          var size = view.getVisibleSize();
          this.viewWidth = size.width;
          this.viewHeight = size.height;
          this.scale = Math.min(size.width / DESIGN_WIDTH, size.height / DESIGN_HEIGHT) || 1;
          // 逻辑布局恒定按 750×1334 设计稿算，再整体缩放到可见区域并居中
          this.layout = layoutFor(DESIGN_WIDTH, DESIGN_HEIGHT);
          this.root = new Node('GameRoot');
          var transform = this.root.addComponent(UITransform);
          transform.setAnchorPoint(0, 0);
          transform.setContentSize(DESIGN_WIDTH, DESIGN_HEIGHT);
          this.node.addChild(this.root);
          this.root.setScale(this.scale, this.scale, 1);
          this.root.setPosition(-(DESIGN_WIDTH * this.scale) / 2, -(DESIGN_HEIGHT * this.scale) / 2);
          var bgLayer = newLayer('BgLayer', this.root, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.bg = addGraphics(bgLayer);
          this.board = new BoardView(this.root, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.tray = new TrayView(this.root, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.hud = new HudView(this.root, DESIGN_WIDTH, DESIGN_HEIGHT);
          this.input = new InputController({
            boardLayout: function boardLayout() {
              return _this2.board.boardLayout;
            },
            canPlace: function canPlace(uid, rotation, anchor) {
              var _this2$gs;
              var session = (_this2$gs = _this2.gs) == null ? void 0 : _this2$gs.session;
              if (!session) return false;
              var shape = session.shapeOf(uid);
              if (!shape) return false;
              // 预览判定复用 core 的 canPlace（通过 Session 暴露的棋盘状态）
              return canPlacePreview(session, uid, rotation, anchor);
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
              return _this2.gs.openGallery();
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
            },
            onToggleMusic: function onToggleMusic() {
              _this2.gs.save.settings.music = !_this2.gs.save.settings.music;
              _this2.gs.persist();
            },
            onToggleSfx: function onToggleSfx() {
              _this2.gs.save.settings.sfx = !_this2.gs.save.settings.sfx;
              _this2.gs.persist();
            },
            onToggleHaptics: function onToggleHaptics() {
              _this2.gs.save.settings.haptics = !_this2.gs.save.settings.haptics;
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
          void this.initialize();
        };
        _proto.initialize = /*#__PURE__*/function () {
          var _initialize = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
            var _this3 = this;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  setEmojiResolver(function (animalId) {
                    var _ANIMAL_BY_ID$get$emo, _ANIMAL_BY_ID$get;
                    return (_ANIMAL_BY_ID$get$emo = (_ANIMAL_BY_ID$get = ANIMAL_BY_ID.get(animalId)) == null ? void 0 : _ANIMAL_BY_ID$get.emoji) != null ? _ANIMAL_BY_ID$get$emo : '🐾';
                  });
                  // 美术是可选增强：加载失败自动回退 emoji，不影响开局
                  _context.next = 3;
                  return loadAnimalArt();
                case 3:
                  this.platform = createPlatform({
                    env: DEV_ENV,
                    name: PLATFORM_NAME
                  });
                  this.platform.onLifecycle({
                    onHide: function onHide() {
                      var _this3$gs;
                      return (_this3$gs = _this3.gs) == null ? void 0 : _this3$gs.onHide();
                    },
                    onShow: function onShow() {
                      var _this3$gs2;
                      return (_this3$gs2 = _this3.gs) == null ? void 0 : _this3$gs2.onShow();
                    }
                  });
                  _context.prev = 5;
                  _context.next = 8;
                  return this.platform.init();
                case 8:
                  _context.next = 12;
                  break;
                case 10:
                  _context.prev = 10;
                  _context.t0 = _context["catch"](5);
                case 12:
                  this.gs = new GameState({
                    platform: this.platform,
                    adsConfig: ADS,
                    economy: ECONOMY,
                    configuredSlots: new Set(['AD01', 'AD02', 'AD03', 'AD04', 'AD05'])
                  });
                  _context.next = 15;
                  return this.gs.boot();
                case 15:
                  this.booted = true;
                case 16:
                case "end":
                  return _context.stop();
              }
            }, _callee, this, [[5, 10]]);
          }));
          function initialize() {
            return _initialize.apply(this, arguments);
          }
          return initialize;
        }();
        _proto.update = function update(dt) {
          if (!this.booted) return;
          this.elapsedMs += dt * 1000;
          // 首页停在原地时也要走体力读条与日切：否则"0 体力 + 广告额度已满"会一直停着，
          // 玩家看不到 30 分钟的恢复倒计时，也看不到跨零点后广告次数的恢复。
          if (this.gs.screen === 'Home' && this.elapsedMs - this.homeTickAt >= 1000) {
            this.homeTickAt = this.elapsedMs;
            this.gs.refreshSave();
          }
          if (this.pressedHit && this.input.snapshot.phase === 'pressed') this.input.longPress(this.elapsedMs);
          if (this.hint && this.elapsedMs > this.hintUntil) this.hint = null;
          if (this.toast && this.elapsedMs > this.toastUntil) this.toast = null;
          if (this.gs.result && !this.seenResult) {
            this.seenResult = true;
            this.resultShownAt = this.elapsedMs;
          }
          if (!this.gs.result) this.seenResult = false;
          var snapshot = this.input.snapshot;
          if (snapshot.phase === 'dragging' && !this.draggingLifted) {
            if (snapshot.source === 'board' && snapshot.uid) {
              this.gs.lift(snapshot.uid);
            }
            this.draggingLifted = true;
          }
          this.screens.tick(dt);
          this.renderFrame();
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
          var _skin$palette;
          var skin = this.gs.currentSkin();
          return themeFromPalette((_skin$palette = skin == null ? void 0 : skin.palette) != null ? _skin$palette : {
            bg: '#2f6d4f',
            board: '#3c8a63',
            cell: '#4fa377',
            hole: '#1e4536',
            text: '#f7f3e3',
            accent: '#ffd166'
          });
        };
        _proto.renderFrame = function renderFrame() {
          var _this4 = this;
          var screen = this.displayScreen();
          var palette = this.palette();
          var session = this.gs.session;
          this.renderBackground(palette);
          if (session && screen !== 'Home' && screen !== 'LevelSelect') {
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
              palette: palette,
              layout: this.layout,
              safeTop: 0
            });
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
         * 竖向渐变 + 两团柔光 + 星点，成本几乎为零，但整屏不再是“一块纯色”。
         */;
        _proto.renderBackground = function renderBackground(palette) {
          var width = this.layout.visibleWidth;
          var height = this.layout.visibleHeight;
          var signature = [palette.bg, palette.accent, palette.panelTop, width, height].join('|');
          if (signature === this.bgSignature) return;
          this.bgSignature = signature;
          var g = this.bg;
          g.clear();
          fillGradient(g, {
            x: 0,
            y: 0,
            width: width,
            height: height
          }, height, 0, lighten(palette.bg, palette.isDark ? 0.08 : 0.04), darken(palette.bg, palette.isDark ? 0.26 : 0.1));
          // 固定种子的星点，换肤不闪烁
          var seed = 20261209;
          var rand = function rand() {
            seed = seed * 1664525 + 1013904223 >>> 0;
            return seed / 4294967296;
          };
          g.fillColor = colorOf(withAlpha('#ffffff', 0.05), 255);
          for (var i = 0; i < 28; i++) {
            var x = rand() * width;
            var y = rand() * height;
            var r = 1.5 + rand() * 4;
            g.circle(x, y, r);
          }
          g.fill();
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
            staminaAd: this.staminaAdRow(),
            canDoubleAd: ((_gs$result = gs.result) == null ? void 0 : _gs$result.canDoubleAd) === true && gs.canShowAd('AD02').ok,
            animals: Array.from(ANIMAL_BY_ID.values()),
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

        _proto.toDesign = function toDesign(location) {
          // getUILocation 原点在可见区域左下角；先换算到 root 的本地设计坐标（左上角原点）
          var rootLeft = this.viewWidth / 2 - DESIGN_WIDTH * this.scale / 2;
          var rootBottom = this.viewHeight / 2 - DESIGN_HEIGHT * this.scale / 2;
          var localX = (location.x - rootLeft) / this.scale;
          var localY = (location.y - rootBottom) / this.scale;
          return {
            x: localX,
            y: DESIGN_HEIGHT - localY
          };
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
          if (this.inputLocked()) return;
          if (this.gs.screen === 'Playing') {
            var hudButton = this.hud.hitTest(point);
            if (hudButton) {
              this.onHudButton(hudButton);
              return;
            }
            var hit = this.hitTest(point);
            if (!hit) return;
            this.pressedHit = hit;
            this.draggingLifted = false;
            this.input.press(point, hit, this.elapsedMs);
          }
        };
        _proto.onTouchMove = function onTouchMove(event) {
          if (this.gs.screen === 'LevelEditor') return;
          if (!this.pressedHit) return;
          this.input.move(this.toDesign(event.getUILocation()), this.elapsedMs);
        };
        _proto.onTouchEnd = function onTouchEnd(event) {
          if (this.gs.screen === 'LevelEditor') {
            var _this$editor3;
            (_this$editor3 = this.editor) == null || _this$editor3.touchEnd(this.toDesign(event.getUILocation()));
            return;
          }
          if (!this.pressedHit) return;
          var action = this.input.release(this.elapsedMs);
          this.pressedHit = null;
          this.applyAction(action);
        };
        _proto.onTouchCancel = function onTouchCancel() {
          if (this.gs.screen === 'LevelEditor') {
            var _this$editor4;
            (_this$editor4 = this.editor) == null || _this$editor4.touchCancel();
            return;
          }
          this.input.cancel();
          this.pressedHit = null;
          this.draggingLifted = false;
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
              return {
                source: 'tray',
                uid: slot.uid,
                rect: rect,
                rotation: session.rotationOf(slot.uid)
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
              var maxX = 0;
              var maxY = 0;
              for (var _iterator3 = _createForOfIteratorHelperLoose(cells), _step3; !(_step3 = _iterator3()).done;) {
                var _step3$value = _step3.value,
                  cx = _step3$value[0],
                  cy = _step3$value[1];
                if (cx > maxX) maxX = cx;
                if (cy > maxY) maxY = cy;
              }
              return {
                v: {
                  source: 'board',
                  uid: uid,
                  rect: {
                    x: layout.originX + placement.anchor[0] * layout.cellSize,
                    y: layout.originY + placement.anchor[1] * layout.cellSize,
                    width: (maxX + 1) * layout.cellSize,
                    height: (maxY + 1) * layout.cellSize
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
                  var animalId = (_session$level$animal = session.level.animals.find(function (a) {
                    return a.uid === action.uid;
                  })) == null ? void 0 : _session$level$animal.animalId;
                  if (animalId) this.gs.collectAnimal(animalId);
                } else {
                  this.showToast(this.errorText(result.error));
                }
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
          this.draggingLifted = false;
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
          var _doUndo = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2() {
            var outcome;
            return _regeneratorRuntime().wrap(function _callee2$(_context2) {
              while (1) switch (_context2.prev = _context2.next) {
                case 0:
                  outcome = this.gs.undo();
                  if (!outcome.ok) {
                    _context2.next = 3;
                    break;
                  }
                  return _context2.abrupt("return");
                case 3:
                  if (outcome.needAd) {
                    _context2.next = 6;
                    break;
                  }
                  this.showToast(t('toast.undoEmpty'));
                  return _context2.abrupt("return");
                case 6:
                  _context2.next = 8;
                  return this.withAd('AD04');
                case 8:
                  if (!_context2.sent) {
                    _context2.next = 10;
                    break;
                  }
                  this.gs.undo();
                case 10:
                case "end":
                  return _context2.stop();
              }
            }, _callee2, this);
          }));
          function doUndo() {
            return _doUndo.apply(this, arguments);
          }
          return doUndo;
        }();
        _proto.doHint = /*#__PURE__*/function () {
          var _doHint = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
            var outcome, again;
            return _regeneratorRuntime().wrap(function _callee3$(_context3) {
              while (1) switch (_context3.prev = _context3.next) {
                case 0:
                  outcome = this.gs.hint();
                  if (!(outcome.ok && outcome.target)) {
                    _context3.next = 4;
                    break;
                  }
                  this.showHint(outcome.target);
                  return _context3.abrupt("return");
                case 4:
                  if (!outcome.needAd) {
                    _context3.next = 11;
                    break;
                  }
                  _context3.next = 7;
                  return this.withAd('AD03');
                case 7:
                  if (!_context3.sent) {
                    _context3.next = 10;
                    break;
                  }
                  again = this.gs.hint();
                  if (again.ok && again.target) this.showHint(again.target);
                case 10:
                  return _context3.abrupt("return");
                case 11:
                  if (outcome.error === 'NO_HINT') this.showToast(t('toast.hintNoSolution'));
                case 12:
                case "end":
                  return _context3.stop();
              }
            }, _callee3, this);
          }));
          function doHint() {
            return _doHint.apply(this, arguments);
          }
          return doHint;
        }();
        _proto.showHint = function showHint(target) {
          this.hint = target;
          this.hintUntil = this.elapsedMs + HINT_DURATION_MS;
        };
        _proto.startLevel = function startLevel(levelId) {
          var _this6 = this;
          var result = this.gs.startLevel(levelId);
          if (result.ok) {
            this.resultShownAt = 0;
            this.seenResult = false;
            this.hint = null;
            this.trayPage = 0;
            return;
          }
          if (result.reason === 'NO_STAMINA') {
            if (this.gs.canShowAd('AD01').ok) {
              void this.withAd('AD01').then(function (ok) {
                if (ok) _this6.gs.startLevel(levelId);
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
          var _watchStaminaAd = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
            return _regeneratorRuntime().wrap(function _callee4$(_context4) {
              while (1) switch (_context4.prev = _context4.next) {
                case 0:
                  if (this.gs.canShowAd('AD01').ok) {
                    _context4.next = 3;
                    break;
                  }
                  this.showToast(this.staminaAdBlockedText());
                  return _context4.abrupt("return");
                case 3:
                  _context4.next = 5;
                  return this.withAd('AD01');
                case 5:
                case "end":
                  return _context4.stop();
              }
            }, _callee4, this);
          }));
          function watchStaminaAd() {
            return _watchStaminaAd.apply(this, arguments);
          }
          return watchStaminaAd;
        }();
        _proto.withAd = /*#__PURE__*/function () {
          var _withAd = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5(slotId) {
            var outcome;
            return _regeneratorRuntime().wrap(function _callee5$(_context5) {
              while (1) switch (_context5.prev = _context5.next) {
                case 0:
                  if (!this.adsBusy) {
                    _context5.next = 2;
                    break;
                  }
                  return _context5.abrupt("return", false);
                case 2:
                  this.adsBusy = true;
                  _context5.prev = 3;
                  _context5.next = 6;
                  return this.gs.playAd(slotId);
                case 6:
                  outcome = _context5.sent;
                  if (!outcome.rewarded) {
                    this.showToast(outcome.shown && outcome.reason === 'NOT_COMPLETED' ? t('ad.notCompleted') : this.adDenyText(outcome.reason));
                  }
                  return _context5.abrupt("return", outcome.rewarded);
                case 9:
                  _context5.prev = 9;
                  this.adsBusy = false;
                  return _context5.finish(9);
                case 12:
                case "end":
                  return _context5.stop();
              }
            }, _callee5, this, [[3,, 9, 12]]);
          }));
          function withAd(_x) {
            return _withAd.apply(this, arguments);
          }
          return withAd;
        }();
        _proto.showToast = function showToast(text) {
          if (!text) return;
          this.toast = text;
          this.toastUntil = this.elapsedMs + 2000;
        };
        _proto.onDestroy = function onDestroy() {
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

      /** 预览合法性：与 Session 内部使用同一套 core 判定。 */
      function canPlacePreview(session, uid, rotation, anchor) {
        var _shape$rotations$rota;
        var shape = session.shapeOf(uid);
        if (!shape) return false;
        // Session 的 canPlace 语义与 core 一致：越界/压洞/重叠都非法
        var board = session.board;
        var cells = (_shape$rotations$rota = shape.rotations[rotation]) != null ? _shape$rotations$rota : shape.cells;
        for (var _iterator4 = _createForOfIteratorHelperLoose(cells), _step4; !(_step4 = _iterator4()).done;) {
          var _step4$value = _step4.value,
            cx = _step4$value[0],
            cy = _step4$value[1];
          var gx = anchor[0] + cx;
          var gy = anchor[1] + cy;
          if (gx < 0 || gy < 0 || gx >= board.cols || gy >= board.rows) return false;
          var index = gy * board.cols + gx;
          if (board.terrain[index] !== 1) return false;
          if (board.occupied[index] === 1) return false;
        }
        return true;
      }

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
  var _createForOfIteratorHelperLoose, _createClass, _asyncToGenerator, _regeneratorRuntime, cclegacy, starsFor, LEVEL_BY_ID, LEVEL_IDS, shapesForLevel, ANIMAL_BY_ID, SKIN_BY_ID, findSlot, AdService, tick, isLevelUnlocked, skinUnlockState, applyClear, doubleLeaves, sumStars, pendingGuideFor, completeGuide, writeSave, resetSave, defaultSave, loadSave, Session, regen, spendStamina, staminaRecoverRemainMs, grantStamina, applyLoginBonus, Telemetry;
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
          this.guideStep = null;
          this.settled = false;
          this.booted = false;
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
                  this.save = loaded.save;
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
                    coldStart: loaded.status !== 'loaded'
                  });
                  this.screen = 'Home';
                  this.booted = true;
                case 11:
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
          var result = writeSave(this.platform.storage, this.save);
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
      function hintFor(_ref) {
        var state = _ref.state,
          level = _ref.level,
          placements = _ref.placements,
          shapes = _ref.shapes;
        // 路线 1：沿某个解的前缀推进
        for (var _iterator3 = _createForOfIteratorHelperLoose(level.solutions), _step3; !(_step3 = _iterator3()).done;) {
          var solution = _step3.value;
          if (!isPrefixOf(placements, solution)) continue;
          var next = solution.find(function (p) {
            return !placements.has(p.uid);
          });
          if (!next) continue;
          var shape = shapes.get(next.uid);
          if (!shape) continue;
          if (canPlace(state, shape, next.rotation, next.anchor) !== null) continue;
          return {
            kind: 'place',
            uid: next.uid,
            rotation: next.rotation,
            anchor: next.anchor,
            cells: shapeCells(shape, next.rotation)
          };
        }

        // 路线 2：偏离所有解，提示回退冲突实例（优先最近放置的）
        var best = null;
        for (var _iterator4 = _createForOfIteratorHelperLoose(level.solutions), _step4; !(_step4 = _iterator4()).done;) {
          var _solution = _step4.value;
          var conflicts = solutionConflicts(placements, _solution);
          if (!best || conflicts.length < best.conflicts.length) {
            best = {
              solution: _solution,
              conflicts: conflicts
            };
          }
        }
        if (best && best.conflicts.length > 0) {
          var order = Array.from(placements.keys());
          var conflictSet = new Set(best.conflicts);
          for (var i = order.length - 1; i >= 0; i--) {
            var uid = order[i];
            if (conflictSet.has(uid)) return {
              kind: 'lift',
              uid: uid,
              reason: 'solution_conflict'
            };
          }
        }
        return null; // 仅"初始局面且无任何解"时出现，属数据错误
      }

      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HudView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts', './nodes.ts', './style.ts', './theme.ts'], function (exports) {
  var _extends, cclegacy, hudRect, newLayer, addGraphics, LabelPool, fillRound, fillGradient, strokeRound, bottomLeft, colorOf, withAlpha, mix;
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
      fillGradient = module.fillGradient;
      strokeRound = module.strokeRound;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
    }, function (module) {
      withAlpha = module.withAlpha;
      mix = module.mix;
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

          // 悬浮卡片：投影 + 渐变 + 描边
          fillRound(g, _extends({}, area, {
            y: area.y + 6
          }), this.visibleHeight, withAlpha(p.shadow, 0.18), 255, 24);
          fillRound(g, _extends({}, area, {
            y: area.y + 3
          }), this.visibleHeight, withAlpha(p.shadow, 0.14), 255, 24);
          fillGradient(g, area, this.visibleHeight, 24, p.panelTop, p.panelBottom);
          strokeRound(g, area, this.visibleHeight, p.border, 255, 24, 1.5, 0.75);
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
            fontSize: 33,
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
          fillRound(g, pill1, this.visibleHeight, mix(p.panelBottom, p.text, 0.1), 255, 21);
          fillRound(g, pill2, this.visibleHeight, mix(p.panelBottom, p.text, 0.1), 255, 21);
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
          var radius = 18;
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

System.register("chunks:///_virtual/index.ts", ['cc', './mock.ts', './wechat.ts'], function (exports) {
  var cclegacy, createMockPlatform, createWechatPlatform;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      createMockPlatform = module.createMockPlatform;
    }, function (module) {
      createWechatPlatform = module.createWechatPlatform;
    }],
    execute: function () {
      exports({
        configuredSlotsOf: configuredSlotsOf,
        createPlatform: createPlatform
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
      var DEV_ENV = exports('DEV_ENV', {
        env: 'dev',
        version: '0.1.0',
        resVersion: '10001',
        remoteBaseUrl: '',
        adUnitIds: {
          AD01: 'mock-ad-unit-01',
          AD02: 'mock-ad-unit-02',
          AD03: 'mock-ad-unit-03',
          AD04: 'mock-ad-unit-04',
          AD05: 'mock-ad-unit-05'
        },
        telemetryEnabled: true,
        logLevel: 'debug'
      });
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
  var cclegacy, DESIGN_WIDTH, TRAY_PAGE_SIZE, DESIGN_HEIGHT, TRAY_SLOTS_PER_ROW, TRAY_ROWS;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      DESIGN_WIDTH = module.DESIGN_WIDTH;
      TRAY_PAGE_SIZE = module.TRAY_PAGE_SIZE;
      DESIGN_HEIGHT = module.DESIGN_HEIGHT;
      TRAY_SLOTS_PER_ROW = module.TRAY_SLOTS_PER_ROW;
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

      /** 托盘槽位（每页 16 个，8 列 × 2 行）。 */
      function traySlotRects(layout, page, instanceCount) {
        var tray = trayRect(layout);
        var slotWidth = tray.width / TRAY_SLOTS_PER_ROW;
        var slotHeight = tray.height / TRAY_ROWS;
        var total = pageCountOf(instanceCount);
        var currentPage = Math.max(0, Math.min(page, total - 1));
        var remaining = Math.max(0, instanceCount - currentPage * TRAY_PAGE_SIZE);
        var slotsOnPage = Math.min(TRAY_PAGE_SIZE, remaining);
        var rects = [];
        for (var i = 0; i < slotsOnPage; i++) {
          var row = Math.floor(i / TRAY_SLOTS_PER_ROW);
          var col = i % TRAY_SLOTS_PER_ROW;
          rects.push({
            x: tray.x + col * slotWidth,
            y: tray.y + row * slotHeight,
            width: slotWidth,
            height: slotHeight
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

System.register("chunks:///_virtual/main", ['./ads.ts', './clock.ts', './daily.ts', './economy.ts', './gameState.ts', './guide.ts', './levelEditor.ts', './save.ts', './session.ts', './stamina.ts', './telemetry.ts', './board.ts', './constants.ts', './hint.ts', './shape.ts', './stars.ts', './types.ts', './bundled.generated.ts', './config.ts', './index.ts', './mock.ts', './platform.ts', './wechat.ts', './BoardView.ts', './GameEntry.ts', './HudView.ts', './LevelEditorView.ts', './ScreenView.ts', './TrayView.ts', './animalArt.ts', './artSprites.ts', './boardMath.ts', './inputController.ts', './layout.ts', './nodes.ts', './rotateQueue.ts', './style.ts', './theme.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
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
        var _options$visibleHeigh, _options$fontSize, _options$fontSize2, _options$color;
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
          var _options$fontSize3;
          if (options === void 0) {
            options = {};
          }
          var label = this.at(index);
          label.node.active = true;
          setLabel(label, rect, text, this.visibleHeight);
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
            lang: 'zh-CN'
          },
          stats: {
            totalClears: Math.max(0, Math.round(num(statsRaw.totalClears))),
            totalStars: Math.max(0, Math.round(num(statsRaw.totalStars))),
            playMs: Math.max(0, num(statsRaw.playMs))
          }
        };
      }
      /** 读取存档；未知版本先备份到 save_backup 再重置（§12.4）。 */
      function loadSave(storage, now) {
        var raw = null;
        try {
          raw = storage.get(SAVE_KEY);
        } catch (_unused) {
          raw = null;
        }
        if (raw === null || raw === undefined) return {
          save: defaultSave(now),
          status: 'default'
        };
        var version = isObject(raw) ? raw.version : undefined;
        if (version !== 1) {
          try {
            storage.set(SAVE_BACKUP_KEY, raw);
          } catch (_unused2) {
            /* 备份失败不阻塞 */
          }
          return {
            save: defaultSave(now),
            status: 'reset-unknown-version'
          };
        }
        return {
          save: hydrateSave(raw, now),
          status: 'loaded'
        };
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
            stamina: save.stamina
          }
        }];
        for (var _i3 = 0, _attempts = attempts; _i3 < _attempts.length; _i3++) {
          var attempt = _attempts[_i3];
          try {
            storage.set(SAVE_KEY, attempt.payload);
            storage.flush();
            return {
              ok: true,
              degrade: attempt.degrade
            };
          } catch (_unused3) {
            // 继续降级
          }
        }
        return {
          ok: false,
          degrade: 'failed'
        };
      }

      /** 清进度：删除 §11.6 全部 key（仅本地）。 */
      function resetSave(storage) {
        for (var _i4 = 0, _arr = [SAVE_KEY, SAVE_BACKUP_KEY, TELEMETRY_KEY, GUIDE_FLAGS_KEY]; _i4 < _arr.length; _i4++) {
          var key = _arr[_i4];
          try {
            storage.remove(key);
          } catch (_unused4) {
            /* 忽略 */
          }
        }
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ScreenView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts', './nodes.ts', './style.ts', './animalArt.ts', './theme.ts', './BoardView.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, Node, UITransform, Sprite, UIOpacity, fullRect, centerButton, resultRect, newLayer, addGraphics, makeButton, LabelPool, fillRound, drawPanel, fillGradient, strokeRound, bottomLeft, colorOf, drawStar, drawShadow, animalArtFrame, artMetaOf, withAlpha, mix, emojiOf;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      UITransform = module.UITransform;
      Sprite = module.Sprite;
      UIOpacity = module.UIOpacity;
    }, function (module) {
      fullRect = module.fullRect;
      centerButton = module.centerButton;
      resultRect = module.resultRect;
    }, function (module) {
      newLayer = module.newLayer;
      addGraphics = module.addGraphics;
      makeButton = module.makeButton;
      LabelPool = module.LabelPool;
    }, function (module) {
      fillRound = module.fillRound;
      drawPanel = module.drawPanel;
      fillGradient = module.fillGradient;
      strokeRound = module.strokeRound;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
      drawStar = module.drawStar;
      drawShadow = module.drawShadow;
    }, function (module) {
      animalArtFrame = module.animalArtFrame;
      artMetaOf = module.artMetaOf;
    }, function (module) {
      withAlpha = module.withAlpha;
      mix = module.mix;
    }, function (module) {
      emojiOf = module.emojiOf;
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
          this.graphics = void 0;
          this.topGraphics = void 0;
          this.labels = void 0;
          this.topLabels = void 0;
          this.decor = null;
          this.fade = void 0;
          this.callbacks = void 0;
          this.visibleWidth = void 0;
          this.visibleHeight = void 0;
          this.signature = '';
          this.confirmReset = false;
          this.data = null;
          this.entering = false;
          this.enterElapsed = 0;
          this.lastScreen = null;
          /** 上一次渲染的体力广告副文案：倒计时每秒变化，原地改 Label，不重建整屏按钮。 */
          this.staminaAdHint = '';
          this.visibleWidth = visibleWidth;
          this.visibleHeight = visibleHeight;
          this.callbacks = callbacks;
          this.root = newLayer('ScreenLayer', parent, visibleWidth, visibleHeight);
          this.graphics = addGraphics(this.root);
          this.labels = new LabelPool(this.root, visibleHeight);
          this.content = newLayer('ScreenContent', this.root, visibleWidth, visibleHeight);
          this.fade = this.content.addComponent(UIOpacity);
          this.fade.opacity = 255;
          var top = newLayer('ScreenTop', this.root, visibleWidth, visibleHeight);
          this.topGraphics = addGraphics(top);
          this.topLabels = new LabelPool(top, visibleHeight);
        }
        var _proto = ScreenView.prototype;
        _proto.render = function render(data) {
          var _data$currentLevelId, _data$toast;
          this.data = data;
          var signature = [data.screen, data.stamina, data.leaves, data.totalStars, (_data$currentLevelId = data.currentLevelId) != null ? _data$currentLevelId : '', data.result ? "" + resultKey(data.result) : '', data.staminaAd.visible ? '1' : '0', data.staminaAd.enabled ? '1' : '0', data.staminaAd.label, data.canDoubleAd ? '1' : '0', (_data$toast = data.toast) != null ? _data$toast : '', data.adsBusy ? '1' : '0', data.equippedSkinId, data.settings.music ? 'm1' : 'm0', data.settings.sfx ? 's1' : 's0', data.settings.haptics ? 'h1' : 'h0', this.confirmReset ? 'c1' : 'c0', data.collected.length].join('|');
          if (signature === this.signature) {
            this.patchStaminaAdHint(data);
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
          this.graphics.clear();
          this.topGraphics.clear();
          this.content.destroyAllChildren();
          this.decor = null;
          this.labels.hideFrom(0);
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
            fillRound(this.graphics, fullRect(data.layout), this.visibleHeight, data.palette.overlay, 255, 0);
          }
          switch (data.screen) {
            case 'Home':
              this.renderHome(data);
              break;
            case 'LevelSelect':
              this.renderLevelSelect(data);
              break;
            case 'Result':
              this.renderResult(data);
              break;
            case 'Paused':
              this.renderPaused(data);
              break;
            case 'Gallery':
              this.renderGallery(data);
              break;
            case 'SkinShop':
              this.renderSkins(data);
              break;
            case 'Settings':
              this.renderSettings(data);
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
        }

        /** 只刷新"体力 x:xx 后恢复"这一行；按钮节点保持不动，避免每秒重建时吞掉点击。 */;
        _proto.patchStaminaAdHint = function patchStaminaAdHint(data) {
          if (data.screen !== 'Home' || !data.staminaAd.visible || data.staminaAd.enabled) return;
          if (data.staminaAd.hint === this.staminaAdHint) return;
          this.staminaAdHint = data.staminaAd.hint;
          var rect = this.staminaAdRect(this.homePanel(data));
          this.labels.place(8, {
            x: rect.x,
            y: rect.y + 42,
            width: rect.width,
            height: 30
          }, data.staminaAd.hint, {
            fontSize: 20,
            color: data.palette.muted,
            visibleHeight: this.visibleHeight
          });
        }

        // ---------------------------------------------------------------- 基础样式
        ;

        _proto.panel = function panel(rect, data) {
          drawPanel(this.graphics, rect, this.visibleHeight, {
            radius: 32,
            top: data.palette.panelTop,
            bottom: data.palette.panelBottom,
            shadow: data.palette.shadow,
            shadowAlpha: 0.38,
            shadowOffset: 18,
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
            drawStar(g, cx + (i - (count - 1) / 2) * spacing, cy, radius, filled, filled ? data.palette.accent : withAlpha(data.palette.muted, 0.55), Math.max(1.5, radius * 0.16));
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
            radius: rect.height >= 90 ? 22 : 16,
            outline: outline
          });
        }

        // ---------------------------------------------------------------- 各屏
        ;

        _proto.renderHome = function renderHome(data) {
          var _this = this,
            _data$currentLevelId2;
          var t = function t(key, params) {
            return data.textOf(key, params);
          };
          // 面板高度跟着按钮数量走：AD01 未配置时不留尴尬的空档
          var footerY = 640 + 92 + (data.staminaAd.visible ? 12 + 80 : 0) + 24;
          var panel = this.homePanel(data);
          this.panel(panel, data);
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 34,
            width: panel.width,
            height: 78
          }, t('app.title'), {
            fontSize: 58,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });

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
          var statsY = panel.y + 140;
          stats.forEach(function (stat, i) {
            var rect = {
              x: panel.x + (panel.width - pillsW) / 2 + i * (pillW + gap),
              y: statsY,
              width: pillW,
              height: 112
            };
            _this.card(rect, data, 22);
            _this.labels.place(1 + i * 2, {
              x: rect.x,
              y: rect.y + 10,
              width: rect.width,
              height: 58
            }, stat.value, {
              fontSize: 42,
              color: data.palette.text,
              visibleHeight: _this.visibleHeight
            });
            _this.labels.place(2 + i * 2, {
              x: rect.x,
              y: rect.y + 66,
              width: rect.width,
              height: 34
            }, stat.name, {
              fontSize: 20,
              color: data.palette.muted,
              visibleHeight: _this.visibleHeight
            });
          });
          var nextLevel = (_data$currentLevelId2 = data.currentLevelId) != null ? _data$currentLevelId2 : firstUnlocked(data);
          var buttonW = 460;
          this.button(centerButton(panel, buttonW, 104, 300), t('home.start'), function () {
            if (nextLevel) _this.callbacks.onStartLevel(nextLevel);else _this.callbacks.onOpenLevels();
          }, data, 'primary', 34);
          this.button(centerButton(panel, buttonW, 92, 424), t('home.levels'), this.callbacks.onOpenLevels, data, 'secondary', 30);
          this.button(centerButton(panel, buttonW, 92, 532), t('home.gallery'), this.callbacks.onOpenGallery, data, 'secondary', 30);
          this.button(centerButton(panel, buttonW, 92, 640), t('home.skins'), this.callbacks.onOpenSkins, data, 'secondary', 30);
          if (data.staminaAd.visible) this.renderStaminaAd(panel, data);
          this.button(centerButton(panel, 380, 64, footerY), t('settings.title'), this.callbacks.onOpenSettings, data, 'ghost', 24);
        }

        /**
         * 体力广告行：可展示 → 正常按钮；额度用尽/不可用 → 置灰卡片 + 恢复倒计时。
         * 关键点：**不隐藏入口**。隐藏后玩家只看到"体力不足，看广告可 +3"却没有广告可看。
         */;
        _proto.renderStaminaAd = function renderStaminaAd(panel, data) {
          var rect = this.staminaAdRect(panel);
          if (data.staminaAd.enabled) {
            this.button(rect, data.staminaAd.label, this.callbacks.onWatchStaminaAd, data, 'secondary', 26);
            return;
          }
          // 置灰入口：点击仍然给出准确原因（由 GameEntry 弹 toast），不做假死按钮
          this.well(rect, data, 18);
          this.hitArea(rect, this.callbacks.onWatchStaminaAd);
          this.labels.place(7, {
            x: rect.x,
            y: rect.y + 8,
            width: rect.width,
            height: 36
          }, data.staminaAd.label, {
            fontSize: 24,
            color: data.palette.muted,
            visibleHeight: this.visibleHeight
          });
          if (data.staminaAd.hint) {
            this.labels.place(8, {
              x: rect.x,
              y: rect.y + 42,
              width: rect.width,
              height: 30
            }, data.staminaAd.hint, {
              fontSize: 20,
              color: data.palette.muted,
              visibleHeight: this.visibleHeight
            });
          }
        };
        _proto.homePanel = function homePanel(data) {
          var footerY = 640 + 92 + (data.staminaAd.visible ? 12 + 80 : 0) + 24;
          return _extends({}, resultRect(data.layout), {
            y: 170,
            height: footerY + 64 + 44
          });
        };
        _proto.staminaAdRect = function staminaAdRect(panel) {
          return centerButton(panel, 460, 80, 640 + 92 + 12);
        }

        /** 透明点击区：置灰入口也要能点出原因提示。 */;
        _proto.hitArea = function hitArea(rect, onClick) {
          var node = new Node('hit-area');
          var transform = node.addComponent(UITransform);
          transform.setAnchorPoint(0, 0);
          transform.setContentSize(rect.width, rect.height);
          var pos = bottomLeft(rect.x, rect.y, rect.height, this.visibleHeight);
          node.setPosition(pos.x, pos.y);
          node.on(Node.EventType.TOUCH_END, onClick, node);
          this.content.addChild(node);
        };
        _proto.renderLevelSelect = function renderLevelSelect(data) {
          var _this2 = this;
          var panel = {
            x: data.layout.offsetX + 30,
            y: 160,
            width: 690,
            height: 1000
          };
          this.panel(panel, data);
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 22,
            width: panel.width,
            height: 64
          }, data.textOf('levelSelect.title'), {
            fontSize: 44,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });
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
            var stars = data.starsOf(levelId);
            var isCurrent = data.currentLevelId === levelId;
            _this2.button(rect, '', function () {
              return _this2.callbacks.onStartLevel(levelId);
            }, data, unlocked ? 'secondary' : 'ghost', 34, isCurrent ? data.palette.accent : undefined);
            _this2.labels.place(1 + i, {
              x: rect.x,
              y: rect.y + 14,
              width: rect.width,
              height: 48
            }, levelId.replace('L', ''), {
              fontSize: 34,
              color: unlocked ? data.palette.text : withAlpha(data.palette.text, 0.55),
              visibleHeight: _this2.visibleHeight
            });
            _this2.drawStars({
              x: rect.x,
              y: rect.y + 66,
              width: rect.width,
              height: 34
            }, unlocked ? stars : 0, unlocked ? 11 : 9, unlocked ? 26 : 20, data);
          });
          this.button({
            x: panel.x + 30,
            y: panel.y + panel.height - 96,
            width: panel.width - 60,
            height: 80
          }, data.textOf('common.close'), this.callbacks.onHome, data, 'ghost', 28);
          this.labels.hideFrom(1 + data.levelIds.length);
        };
        _proto.renderResult = function renderResult(data) {
          var panel = resultRect(data.layout);
          this.panel(panel, data);
          var result = data.result;
          var t = data.textOf;
          if (!result) {
            this.button(centerButton(panel, 400, 88, panel.height / 2), t('common.close'), this.callbacks.onHome, data, 'secondary');
            return;
          }
          var won = result.outcome === 'won';
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 30,
            width: panel.width,
            height: 74
          }, won ? t('result.winTitle') : t('result.loseTitle'), {
            fontSize: 52,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });
          if (won) {
            this.drawStars({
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
          this.card(pill, data, 33);
          this.labels.place(2, pill, t('result.leaves') + " +" + result.leaves + "    " + t('hud.leaves') + " " + data.leaves, {
            fontSize: 28,
            color: data.palette.text,
            visibleHeight: this.visibleHeight
          });
          var offset = 306;
          var step = 92;
          if (data.canDoubleAd) {
            this.button(centerButton(panel, 460, 80, offset), t('result.double'), this.callbacks.onDoubleAd, data, 'secondary', 26);
            offset += step;
          } else if (result.doubled) {
            this.labels.place(3, {
              x: panel.x,
              y: panel.y + offset,
              width: panel.width,
              height: 56
            }, t('result.doubled'), {
              fontSize: 26,
              color: data.palette.success,
              visibleHeight: this.visibleHeight
            });
            offset += 64;
          }
          if (won) {
            this.button(centerButton(panel, 460, 80, offset), t('result.next'), this.callbacks.onNextLevel, data, 'primary', 32);
            offset += step;
          }
          this.button(centerButton(panel, 460, 80, offset), t('result.replay'), this.callbacks.onReplay, data, 'secondary', 30);
          offset += step;
          this.button(centerButton(panel, 460, 80, offset), t('result.home'), this.callbacks.onHome, data, 'ghost', 30);
        };
        _proto.renderPaused = function renderPaused(data) {
          var panel = _extends({}, resultRect(data.layout), {
            y: 250,
            height: 570
          });
          this.panel(panel, data);
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 40,
            width: panel.width,
            height: 78
          }, data.textOf('pause.title'), {
            fontSize: 50,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });
          this.button(centerButton(panel, 420, 88, 176), data.textOf('pause.resume'), this.callbacks.onResume, data, 'primary', 32);
          this.button(centerButton(panel, 420, 88, 284), data.textOf('pause.restart'), this.callbacks.onRestart, data, 'secondary', 28);
          this.button(centerButton(panel, 420, 88, 392), data.textOf('pause.quit'), this.callbacks.onHome, data, 'ghost', 26);
        };
        _proto.renderGallery = function renderGallery(data) {
          var _this3 = this;
          var rows = Math.max(1, Math.ceil(data.animals.length / 4));
          var panel = _extends({}, resultRect(data.layout), {
            y: 200,
            height: 152 + rows * 134 + 110
          });
          this.panel(panel, data);
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 26,
            width: panel.width,
            height: 64
          }, data.textOf('gallery.title'), {
            fontSize: 44,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });
          this.labels.place(1, {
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
            visibleHeight: this.visibleHeight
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
            _this3.well(rect, data, 20);
            var artRect = {
              x: rect.x,
              y: rect.y + 8,
              width: rect.width,
              height: 68
            };
            if (!(collected && _this3.drawAnimalArt(artRect, animal.id))) {
              var emoji = collected ? emojiOf(animal.id) : '❔';
              _this3.labels.place(2 + i * 2, {
                x: rect.x,
                y: rect.y + 12,
                width: rect.width,
                height: 62
              }, emoji, {
                fontSize: 44,
                visibleHeight: _this3.visibleHeight
              });
            }
            _this3.labels.place(3 + i * 2, {
              x: rect.x,
              y: rect.y + 82,
              width: rect.width,
              height: 38
            }, collected ? animal.name : data.textOf('levelSelect.locked'), {
              fontSize: 22,
              color: collected ? data.palette.text : data.palette.muted,
              visibleHeight: _this3.visibleHeight
            });
          });
          this.button({
            x: panel.x + 30,
            y: panel.y + panel.height - 96,
            width: panel.width - 60,
            height: 80
          }, data.textOf('common.close'), this.callbacks.onClose, data, 'ghost', 28);
        };
        _proto.renderSkins = function renderSkins(data) {
          var _this4 = this;
          var panel = _extends({}, resultRect(data.layout), {
            y: 250,
            height: 108 + data.skins.length * 132 + 96 + 30
          });
          this.panel(panel, data);
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 24,
            width: panel.width,
            height: 64
          }, data.textOf('skin.title'), {
            fontSize: 44,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });
          data.skins.forEach(function (skin, i) {
            var row = {
              x: panel.x + 30,
              y: panel.y + 108 + i * 132,
              width: panel.width - 60,
              height: 116
            };
            var state = data.skinRow(skin.id);
            _this4.card(row, data, 20);
            // 皮肤色卡：一眼看到这套配色
            var swatch = {
              x: row.x + 14,
              y: row.y + 14,
              width: 88,
              height: row.height - 28
            };
            _this4.chip(swatch, skin.palette.board, 16);
            _this4.chip({
              x: swatch.x + 10,
              y: swatch.y + 10,
              width: 30,
              height: 30
            }, skin.palette.cell, 10);
            _this4.chip({
              x: swatch.x + 48,
              y: swatch.y + 10,
              width: 30,
              height: 30
            }, skin.palette.hole, 10);
            _this4.chip({
              x: swatch.x + 10,
              y: swatch.y + 48,
              width: 30,
              height: 30
            }, skin.palette.accent, 10);
            _this4.labels.place(1 + i * 2, {
              x: row.x + 116,
              y: row.y + 14,
              width: row.width - 330,
              height: 44
            }, "" + skin.name + (state.equipped ? " \xB7 " + data.textOf('skin.equipped') : ''), {
              fontSize: 28,
              color: data.palette.text,
              align: 'left',
              visibleHeight: _this4.visibleHeight
            });
            var actionRect = {
              x: row.x + row.width - 208,
              y: row.y + 18,
              width: 190,
              height: 80
            };
            if (state.unlocked) {
              _this4.button(actionRect, data.textOf('skin.equipped'), function () {
                return _this4.callbacks.onEquipSkin(skin.id);
              }, data, 'primary', 24);
            } else if (state.canWatchAd) {
              _this4.button(actionRect, data.textOf('skin.unlockAd'), function () {
                return _this4.callbacks.onUnlockSkinAd(skin.id);
              }, data, 'secondary', 22);
            } else {
              _this4.labels.place(2 + i * 2, {
                x: row.x + row.width - 220,
                y: row.y + 34,
                width: 200,
                height: 48
              }, data.textOf('skin.locked'), {
                fontSize: 22,
                color: data.palette.muted,
                align: 'right',
                visibleHeight: _this4.visibleHeight
              });
            }
          });
          this.button({
            x: panel.x + 30,
            y: panel.y + panel.height - 96,
            width: panel.width - 60,
            height: 80
          }, data.textOf('common.close'), this.callbacks.onClose, data, 'ghost', 28);
        };
        _proto.renderSettings = function renderSettings(data) {
          var _this5 = this;
          var panel = _extends({}, resultRect(data.layout), {
            y: 250,
            height: 680
          });
          this.panel(panel, data);
          this.labels.place(0, {
            x: panel.x,
            y: panel.y + 24,
            width: panel.width,
            height: 64
          }, data.textOf('settings.title'), {
            fontSize: 34,
            color: data.palette.text,
            shadow: data.palette.isDark,
            visibleHeight: this.visibleHeight
          });
          var rows = [{
            name: data.textOf('settings.music'),
            value: data.settings.music,
            cb: this.callbacks.onToggleMusic
          }, {
            name: data.textOf('settings.sfx'),
            value: data.settings.sfx,
            cb: this.callbacks.onToggleSfx
          }, {
            name: data.textOf('settings.haptics'),
            value: data.settings.haptics,
            cb: this.callbacks.onToggleHaptics
          }];
          rows.forEach(function (row, i) {
            var rect = {
              x: panel.x + 30,
              y: panel.y + 110 + i * 104,
              width: panel.width - 60,
              height: 88
            };
            _this5.card(rect, data, 20);
            _this5.labels.place(1 + i, {
              x: rect.x + 24,
              y: rect.y + 12,
              width: rect.width - 220,
              height: 64
            }, row.name, {
              fontSize: 30,
              color: data.palette.text,
              align: 'left',
              visibleHeight: _this5.visibleHeight
            });
            _this5.button({
              x: rect.x + rect.width - 172,
              y: rect.y + 14,
              width: 152,
              height: 60
            }, row.value ? 'ON' : 'OFF', row.cb, data, row.value ? 'primary' : 'ghost', 24);
          });
          this.button({
            x: panel.x + 30,
            y: panel.y + 110 + rows.length * 104 + 12,
            width: panel.width - 60,
            height: 76
          }, this.confirmReset ? data.textOf('common.yes') : data.textOf('confirm.clearProgress'), function () {
            if (_this5.confirmReset) {
              _this5.confirmReset = false;
              _this5.callbacks.onResetProgress();
            } else {
              _this5.confirmReset = true;
              _this5.signature = '';
              if (_this5.data) _this5.render(_this5.data);
            }
          }, data, 'danger', 24);
          this.button({
            x: panel.x + 30,
            y: panel.y + 516,
            width: panel.width - 60,
            height: 60
          }, data.textOf('settings.editor'), this.callbacks.onOpenLevelEditor, data, 'ghost', 24);
          this.button({
            x: panel.x + 30,
            y: panel.y + panel.height - 90,
            width: panel.width - 60,
            height: 72
          }, data.textOf('common.close'), this.callbacks.onClose, data, 'ghost', 28);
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
        }

        /** 图鉴格子里的动物贴图；没有美术时返回 false，调用方回退 emoji。 */;
        _proto.drawAnimalArt = function drawAnimalArt(rect, animalId) {
          var meta = artMetaOf(animalId);
          var frame = meta ? animalArtFrame(animalId) : null;
          if (!meta || !frame) return false;
          var cellSize = Math.min((rect.width - 8) / meta.cols, (rect.height - 8) / meta.rows, 34);
          var width = cellSize * meta.cols;
          var height = cellSize * meta.rows;
          var node = new Node("gallery-" + animalId);
          var transform = node.addComponent(UITransform);
          transform.setAnchorPoint(0.5, 0.5);
          transform.setContentSize(width, height);
          node.setPosition(rect.x + rect.width / 2, this.visibleHeight - (rect.y + rect.height / 2));
          this.content.addChild(node);
          var sprite = node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.trim = false;
          sprite.spriteFrame = frame;
          return true;
        };
        return ScreenView;
      }());
      function resultKey(result) {
        return result.levelId + ":" + result.outcome + ":" + result.stars + ":" + result.leaves + ":" + (result.doubled ? 1 : 0) + ":" + (result.canDoubleAd ? 1 : 0);
      }
      function firstUnlocked(data) {
        var _data$levelIds$;
        for (var _iterator = _createForOfIteratorHelperLoose(data.levelIds), _step; !(_step = _iterator()).done;) {
          var _levelId = _step.value;
          if (data.isUnlocked(_levelId) && data.starsOf(_levelId) === 0) return _levelId;
        }
        return (_data$levelIds$ = data.levelIds[0]) != null ? _data$levelIds$ : null;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/session.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './board.ts', './constants.ts', './hint.ts', './shape.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, canPlace, placeCells, removeCells, checkInvariant, parseMask, unplacedCount, isWin, UNDO_STACK_MAX, FREE_UNDO, FREE_HINT, AD04_UNDO_GRANT, hintFor, shapeCells;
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
      hintFor = module.hintFor;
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
        }

        /** R-2.6 / R-5.6 从网格拖起：入栈但不消耗撤销额度。 */;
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
          if (this.hintQuota <= 0) return {
            ok: false,
            error: 'NO_QUOTA'
          };
          var target = hintFor({
            state: this.state,
            level: this.level,
            placements: this.placements,
            shapes: this.shapes
          });
          if (!target) return {
            ok: false,
            error: 'NO_HINT'
          };
          this.hintQuota -= 1;
          this.hintsUsedCount += 1;
          return {
            ok: true,
            target: target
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
          // rotate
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
        for (var _i = 1; _i < midSteps; _i++) cuts.push(edge + (h - edge * 2) * _i / midSteps);
        cuts.push(h - edge);
        for (var _i2 = 0; _i2 <= cornerSteps; _i2++) cuts.push(h - edge + edge * _i2 / cornerSteps);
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
          var angle = -Math.PI / 2 + i * Math.PI / 5;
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
          panelBottom: darken(board, isDark ? 0.16 : 0.08),
          cardTop: lighten(board, isDark ? 0.16 : 0.02),
          cardBottom: lighten(board, isDark ? 0.06 : 0.0),
          well: mix(board, hole, isDark ? 0.34 : 0.18),
          border: isDark ? withAlpha('#ffffff', 0.16) : withAlpha('#0d2a3a', 0.1),
          shadow: isDark ? withAlpha('#000000', 0.34) : withAlpha('#123247', 0.18),
          highlight: isDark ? withAlpha('#ffffff', 0.22) : withAlpha('#ffffff', 0.55),
          muted: mix(text, board, isDark ? 0.42 : 0.48),
          primary: accent,
          primaryText: ink,
          primaryLip: darken(accent, 0.26),
          secondary: isDark ? lighten(board, 0.12) : lighten(board, 0.06),
          secondaryText: text,
          secondaryLip: isDark ? darken(board, 0.14) : darken(board, 0.12),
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

System.register("chunks:///_virtual/TrayView.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './layout.ts', './nodes.ts', './style.ts', './animalArt.ts', './artSprites.ts', './theme.ts', './BoardView.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, _createClass, cclegacy, trayRect, traySlotRects, pageCountOf, newLayer, addGraphics, LabelPool, fillRound, fillGradient, strokeRound, bottomLeft, colorOf, animalArtFrame, artMetaOf, ArtSpriteLayer, withAlpha, mix, animalColor, emojiOf;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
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
      fillGradient = module.fillGradient;
      strokeRound = module.strokeRound;
      bottomLeft = module.bottomLeft;
      colorOf = module.colorOf;
    }, function (module) {
      animalArtFrame = module.animalArtFrame;
      artMetaOf = module.artMetaOf;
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
        _proto.render = function render(input) {
          var signature = this.signatureOf(input);
          if (signature === this.signature) return;
          this.signature = signature;
          var g = this.graphics;
          g.clear();
          this.art.begin();
          var area = trayRect(input.layout);
          var p = input.palette;

          // 底板：投影 + 渐变
          fillRound(g, _extends({}, area, {
            y: area.y + 10
          }), this.visibleHeight, withAlpha(p.shadow, 0.2), 255, 30);
          fillGradient(g, area, this.visibleHeight, 28, p.panelTop, p.panelBottom);
          strokeRound(g, area, this.visibleHeight, p.border, 255, 28, 1.5, 0.75);
          var animals = input.level.animals;
          var rects = traySlotRects(input.layout, input.page, animals.length);
          var pageStart = Math.max(0, Math.min(input.page, pageCountOf(animals.length) - 1)) * rects.length;
          this.slots = [];
          var labelIndex = 0;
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
            // 凹槽：落位后只留很淡的痕迹
            fillRound(g, slot, this.visibleHeight, mix(p.well, p.panelBottom, placed ? 0.2 : 0), placed ? 70 : 255, 16);
            {
              var pos = bottomLeft(slot.x, slot.y, slot.height, this.visibleHeight);
              // 空槽：内阴影更明显；已放置：只留一点凹痕，避免“亮一块”
              g.fillColor = colorOf(withAlpha('#000000', placed ? 0.1 : 0.22));
              g.roundRect(pos.x + 2, pos.y + slot.height - 7, slot.width - 4, 6, 10);
              g.fill();
              if (!placed) {
                g.strokeColor = colorOf(withAlpha('#ffffff', 0.07));
                g.lineWidth = 1;
                g.moveTo(pos.x + 12, pos.y + 1);
                g.lineTo(pos.x + slot.width - 12, pos.y + 1);
                g.stroke();
              }
            }
            if (placed) continue;
            var shape = input.shapeOf(animal.uid);
            if (!shape) continue;
            var rotation = input.rotationOf(animal.uid);
            var cells = (_shape$rotations$rota = shape.rotations[rotation]) != null ? _shape$rotations$rota : shape.cells;
            var animalId = input.animalIdOf(animal.uid);
            var maxX = 0;
            var maxY = 0;
            for (var _iterator = _createForOfIteratorHelperLoose(cells), _step; !(_step = _iterator()).done;) {
              var _step$value = _step.value,
                x = _step$value[0],
                y = _step$value[1];
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
            var meta = artMetaOf(animalId);
            var frame = meta ? animalArtFrame(animalId) : null;
            if (meta && frame) {
              var rotated = rotation % 2 === 1;
              var widthCells = rotated ? meta.rows : meta.cols;
              var heightCells = rotated ? meta.cols : meta.rows;
              var _cellSize = Math.min(38, (rect.width - 24) / widthCells, (rect.height - 24) / heightCells);
              this.art.place(animal.uid, rect.x + rect.width / 2, rect.y + rect.height / 2, _cellSize * meta.cols, _cellSize * meta.rows, rotation, frame);
              continue;
            }
            var cellSize = Math.min(38, (rect.width - 24) / (maxX + 1), (rect.height - 24) / (maxY + 1));
            var originX = rect.x + (rect.width - cellSize * (maxX + 1)) / 2;
            var originY = rect.y + (rect.height - cellSize * (maxY + 1)) / 2;
            var color = animalColor(animalId);
            for (var _iterator2 = _createForOfIteratorHelperLoose(cells), _step2; !(_step2 = _iterator2()).done;) {
              var _step2$value = _step2.value,
                cx = _step2$value[0],
                cy = _step2$value[1];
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
              var _pos = bottomLeft(centerX + (_i - (pages - 1) / 2) * 22, dotY, 8, this.visibleHeight);
              g.fillColor = colorOf(active ? p.accent : mix(p.text, p.panelBottom, 0.5), active ? 255 : 130);
              g.circle(_pos.x, _pos.y + 4, active ? 5 : 3.5);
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
          return [input.level.id, input.page, placements, rotations, input.layout.visibleWidth, input.layout.visibleHeight, p.panelTop, p.panelBottom, p.well, p.accent, p.border].join('|');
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
      /** 渲染 / 命中测试用的已放置动物视图数据。 */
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
          try {
            var _value = wx.getStorageSync(key);
            return _value === '' || _value === undefined || _value === null ? null : _value;
          } catch (_unused) {
            return null;
          }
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
          var ad = this.rewardedAdFor(adUnitId);
          void ad.load()["catch"](function () {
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
          var ad = this.rewardedAdFor(adUnitId);
          return new Promise(function (resolve) {
            var settled = false;
            ad.onClose(function (res) {
              if (settled) return;
              settled = true;
              resolve({
                completed: (res == null ? void 0 : res.isEnded) === true,
                adSessionId: adSessionId
              });
            });
            ad.onError(function (err) {
              var _err$errMsg;
              if (settled) return;
              settled = true;
              var message = (_err$errMsg = err == null ? void 0 : err.errMsg) != null ? _err$errMsg : 'AD_ERROR';
              for (var _iterator = _createForOfIteratorHelperLoose(_this.errorListeners), _step; !(_step = _iterator()).done;) {
                var _cb = _step.value;
                _cb(slotId, message);
              }
              resolve({
                completed: false,
                adSessionId: adSessionId,
                error: message
              });
            });
            ad.show()["catch"](function () {
              ad.load().then(function () {
                return ad.show();
              })["catch"](function (err) {
                if (settled) return;
                settled = true;
                var message = err instanceof Error ? err.message : String(err);
                for (var _iterator2 = _createForOfIteratorHelperLoose(_this.errorListeners), _step2; !(_step2 = _iterator2()).done;) {
                  var _cb2 = _step2.value;
                  _cb2(slotId, message);
                }
                resolve({
                  completed: false,
                  adSessionId: adSessionId,
                  error: message
                });
              });
            });
          });
        };
        _proto2.showInterstitial = /*#__PURE__*/function () {
          var _showInterstitial = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(slotId) {
            var adUnitId, ad;
            return _regeneratorRuntime().wrap(function _callee$(_context) {
              while (1) switch (_context.prev = _context.next) {
                case 0:
                  adUnitId = this.adUnitIds[slotId];
                  if (adUnitId) {
                    _context.next = 3;
                    break;
                  }
                  return _context.abrupt("return", {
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
                  _context.prev = 5;
                  _context.next = 8;
                  return ad.show();
                case 8:
                  return _context.abrupt("return", {
                    shown: true
                  });
                case 11:
                  _context.prev = 11;
                  _context.t0 = _context["catch"](5);
                  return _context.abrupt("return", {
                    shown: false,
                    error: _context.t0 instanceof Error ? _context.t0.message : String(_context.t0)
                  });
                case 14:
                case "end":
                  return _context.stop();
              }
            }, _callee, this, [[5, 11]]);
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
          var ad = this.rewardedCache.get(adUnitId);
          if (!ad) {
            ad = wx.createRewardedVideoAd({
              adUnitId: adUnitId
            });
            this.rewardedCache.set(adUnitId, ad);
          }
          return ad;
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
              var _submit = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2() {
                return _regeneratorRuntime().wrap(function _callee2$(_context2) {
                  while (1) switch (_context2.prev = _context2.next) {
                    case 0:
                      return _context2.abrupt("return", undefined);
                    case 1:
                    case "end":
                      return _context2.stop();
                  }
                }, _callee2);
              }));
              function submit() {
                return _submit.apply(this, arguments);
              }
              return submit;
            }(),
            readOwnBest: function () {
              var _readOwnBest = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
                return _regeneratorRuntime().wrap(function _callee3$(_context3) {
                  while (1) switch (_context3.prev = _context3.next) {
                    case 0:
                      return _context3.abrupt("return", null);
                    case 1:
                    case "end":
                      return _context3.stop();
                  }
                }, _callee3);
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
          var _init = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
            var info, safe;
            return _regeneratorRuntime().wrap(function _callee4$(_context4) {
              while (1) switch (_context4.prev = _context4.next) {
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
                  return _context4.abrupt("return", Promise.resolve());
                case 4:
                case "end":
                  return _context4.stop();
              }
            }, _callee4, this);
          }));
          function init() {
            return _init.apply(this, arguments);
          }
          return init;
        }();
        _proto3.login = /*#__PURE__*/function () {
          var _login = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5() {
            return _regeneratorRuntime().wrap(function _callee5$(_context5) {
              while (1) switch (_context5.prev = _context5.next) {
                case 0:
                  return _context5.abrupt("return", {
                    ok: false
                  });
                case 1:
                case "end":
                  return _context5.stop();
              }
            }, _callee5);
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