export function toTree<T>(nodes: any[], id = 'id', parentId = 'parentId', children = 'children') {
  if (!Array.isArray(nodes)) {
    return [];
  }

  const tree = [] as Array<T>;

  // 由于 Node 的 id 类型不明确，所以这里不能使用 { } 来做映射表，
  // 因为 { } 的 Key 只能是 string | number | symbol 类型
  // const treeMap = {};
  const treeMap = new Map<any, any>();

  for (const node of nodes) {
    treeMap.set(node[id], { ...node });
  }
  for (const [, node] of treeMap) {
    // 这里 pNode 的类型推断出来是 unknown，但是为了能使用它，得把它转换成 any
    const pNode: any = treeMap.get(node[parentId]);

    if (pNode) {
      // 可以写成 (pNode[children] ??= []).push(node);
      (pNode[children] || (pNode[children] = [])).push(node);
    } else {
      tree.push(node);
    }
  }
  return tree;
}
export function toEndProductSkuInfos(degreesType: string, skus: Array<Base.BasicSkuResponse> | undefined | null, skuInfos: Array<Base.SkuInfoResponse> | undefined | null, qtyField: any) {
  if (!skus || skus.length === 0) return [];
  // 1. 提取 CYL（去重、排序）
  const cylSet = new Set<number>();
  for (const sku of skus) {
    const cyl = sku.keyAttributes?.['CYL'];
    if (cyl !== undefined) cylSet.add(Number(cyl));
  }
  const cyls = Array.from(cylSet).sort((a, b) => Math.abs(a) - Math.abs(b));

  // 2. 提取 SPH（过滤 + 排序）
  const sphSet = new Set<number>();
  for (const sku of skus) {
    const sph = sku.keyAttributes?.['SPH'];
    if (sph === undefined) continue;
    const numSph = Number(sph);
    if (degreesType === '-/-' && numSph > 0) continue;
    if (degreesType === '+/-' && numSph <= 0) continue;
    sphSet.add(numSph);
  }

  let sphs = Array.from(sphSet);
  if (degreesType === '-/-') {
    sphs.sort((a, b) => b - a);
  } else {
    sphs.sort((a, b) => a - b);
  }

  // 3. 构建查找 Map（skuInfos）
  const skuInfoMap = new Map<string, Base.SkuInfoResponse>();
  if (skuInfos) {
    for (const item of skuInfos) {
      const sph = item.skuAttributes?.['SPH'];
      const cyl = item.skuAttributes?.['CYL'];
      if (sph !== undefined && cyl !== undefined) {
        skuInfoMap.set(`${Number(sph)}_${Number(cyl)}`, item);
      }
    }
  }

  // 4. 构建 sku Map
  const skuMap = new Map<string, Base.BasicSkuResponse>();
  for (const sku of skus) {
    const sph = sku.keyAttributes?.['SPH'];
    const cyl = sku.keyAttributes?.['CYL'];
    if (sph !== undefined && cyl !== undefined) {
      skuMap.set(`${Number(sph)}_${Number(cyl)}`, sku);
    }
  }

  // 5. 生成矩阵数据（使用普通对象，减少响应式开销）
  const result: any[] = [];
  for (const sph of sphs) {
    const row: any = { sph };
    for (const cyl of cyls) {
      const key = `${sph}_${cyl}`;
      const sku = skuMap.get(key);
      const skuInfo = skuInfoMap.get(key);

      // 使用普通对象，不进行深度响应式
      const cell: any = {
        salesSkuId: sku?.salesSkuId ?? null,
        salesSpuId: sku?.salesSpuId ?? null,
        skuId: sku?.skuId ?? null,
        spuId: sku?.spuId ?? null,
        skuAttributes: sku?.keyAttributes ?? null,
        otherAttributes: skuInfo?.otherAttributes ?? null,
      };
      cell[qtyField] = skuInfo ? (!(skuInfo as any)[qtyField] ? null : (skuInfo as any)[qtyField]) : null;
      row[cyl.toString()] = cell;
    }
    result.push(row);
  }
  return result;
}
export function toSemiProductSkuInfos(skus: Array<Base.BasicSkuResponse> | undefined | null, skuInfos: Array<Base.SkuInfoResponse> | undefined | null, qtyType: any) {
  if (!skus) return undefined;
  const eyeTypes = ['RL', 'R', 'L'];
  // 三个尺寸属性解析后任意一个是 NaN，就维持原逻辑：既不并行，也匹配不到任何 sku/skuInfo（NaN == NaN 恒为 false）
  const parseDims = (attrs: any) => {
    const diameter = parseInt(attrs ? attrs['Diameter'] : null);
    const base = parseInt(attrs ? attrs['Base'] : null);
    const add = parseInt(attrs ? attrs['Add'] : null);
    return { diameter, base, add, rowKey: `${diameter}|${base}|${add}`, usable: !Number.isNaN(diameter) && !Number.isNaN(base) && !Number.isNaN(add) };
  };
  // 原来每个格子都要在 skus / skuInfos 里 find 一遍，行数一多就是 O(n²)；这里先按 尺寸+眼别 建一次索引
  const skuIndex = new Map<string, Base.BasicSkuResponse>();
  for (const sku of skus) {
    const dims = parseDims(sku.keyAttributes);
    if (!dims.usable) continue;
    const key = `${dims.rowKey}|${sku.keyAttributes ? sku.keyAttributes['EyeType'] : null}`;
    if (!skuIndex.has(key)) skuIndex.set(key, sku);
  }
  const skuInfoIndex = new Map<string, Base.SkuInfoResponse>();
  for (const item of skuInfos ?? []) {
    const dims = parseDims(item.skuAttributes);
    if (!dims.usable) continue;
    const key = `${dims.rowKey}|${item.skuAttributes ? item.skuAttributes['EyeType'] : null}`;
    if (!skuInfoIndex.has(key)) skuInfoIndex.set(key, item);
  }
  const ranges = skus
    .map(x => parseDims(x.keyAttributes))
    .sort((a, b) => {
      // 按 diameter 升序
      if (a.diameter !== b.diameter) return a.diameter - b.diameter;
      // 若 diameter 相同，按 base 升序
      if (a.base !== b.base) return a.base - b.base;
      // 若 base 也相同，按 add 升序
      return a.add - b.add;
    });
  const xyTables: any[] = [];
  const addedRowKeys = new Set<string>();
  for (let range of ranges) {
    if (range.usable) {
      if (addedRowKeys.has(range.rowKey)) {
        continue;
      }
      addedRowKeys.add(range.rowKey);
    }
    let xyTable = {} as any;
    xyTable['diameter'] = range.diameter;
    xyTable['base'] = range.base;
    xyTable['add'] = range.add;
    for (let eyeType of eyeTypes) {
      const item = range.usable ? skuInfoIndex.get(`${range.rowKey}|${eyeType}`) : undefined;
      const sku = range.usable ? skuIndex.get(`${range.rowKey}|${eyeType}`) : undefined;
      const row = (xyTable[eyeType] = {} as any);
      row['hasSku'] = sku != undefined;
      row['salesSkuId'] = sku?.salesSkuId;
      row['salesSpuId'] = sku?.salesSpuId;
      //row['salesSpuCode'] = sku?.salesSpuCode;
      //row['salesSpuName'] = sku?.salesSpuName;
      row['skuId'] = sku?.skuId;
      row['spuId'] = sku?.spuId;
      //row['spuCode'] = sku?.spuCode;
      //row['spuName'] = sku?.spuName;
      //row['supplierId'] = sku?.supplierId;
      //row['supplierCode'] = sku?.supplierCode;
      //row['supplierName'] = sku?.supplierName;
      //row['unit'] = sku?.unit;
      row['skuAttributes'] = sku?.keyAttributes;
      row['otherAttributes'] = null;
      row[qtyType] = null;
      if (item != undefined) {
        let qty = !item[qtyType as keyof typeof item] ? null : item[qtyType as keyof typeof item];
        row[qtyType] = qty;
        row['otherAttributes'] = item.otherAttributes;
        //row['color'] = item.sku.color;
      }
    }
    xyTables.push(xyTable);
  }
  return xyTables.sort((a, b) => {
    if (a.diameter === b.diameter) {
      return a.base - b.base;
    } else if (a.base === b.base) {
      return a.add - b.add;
    }
    return a.diameter - b.diameter;
  });

  // for (let sku of skus) {
  //   const item = skuInfos?.find(
  //     x =>
  //       (x.skuAttributes ? x.skuAttributes['EyeType'] : null) == (sku.keyAttributes ? sku.keyAttributes['EyeType'] : null) &&
  //       (x.skuAttributes ? x.skuAttributes['Diameter'] : null) == (sku.keyAttributes ? sku.keyAttributes['Diameter'] : null) &&
  //       (x.skuAttributes ? x.skuAttributes['Base'] : null) == (sku.keyAttributes ? sku.keyAttributes['Base'] : null) &&
  //       (x.skuAttributes ? x.skuAttributes['Add'] : null) == (sku.keyAttributes ? sku.keyAttributes['Add'] : null)
  //   );
  //   let xyTable = xyTables.find(
  //     x =>
  //       x.diameter == (sku.keyAttributes ? sku.keyAttributes['Diameter'] : null) &&
  //       x.base == (sku.keyAttributes ? sku.keyAttributes['Base'] : null) &&
  //       x.add == (sku.keyAttributes ? sku.keyAttributes['Add'] : null)
  //   );
  //   if (!xyTable) {
  //     xyTable = {} as any;
  //     xyTable['diameter'] = sku.keyAttributes ? sku.keyAttributes['Diameter'] : null;
  //     xyTable['base'] = sku.keyAttributes ? sku.keyAttributes['Base'] : null;
  //     xyTable['add'] = sku.keyAttributes ? sku.keyAttributes['Add'] : null;
  //     //xyTable['customerOrderCode'] = null;
  //     xyTable['isR'] = false;
  //     xyTable['isL'] = false;
  //     xyTable['isRL'] = false;
  //     xyTable['rQty'] = null;
  //     xyTable['lQty'] = null;
  //     xyTable['rlQty'] = null;
  //     xyTables.push(xyTable);
  //   }
  //   let qty = null;
  //   if (item) {
  //     qty = !item[qtyType as keyof typeof item] ? null : item[qtyType as keyof typeof item];
  //     //xyTable['customerOrderCode'] = item.customerOrderCode;
  //   }
  //   if (lensRange.eyeType == 'R') {
  //     xyTable['isR'] = true;
  //     if (item) xyTable['rQty'] = qty;
  //   } else if (lensRange.eyeType == 'L') {
  //     xyTable['isL'] = true;
  //     if (item) xyTable['lQty'] = qty;
  //   } else {
  //     xyTable['isRL'] = true;
  //     if (item) xyTable['rlQty'] = qty;
  //   }
  // }
  // return xyTables.sort((a, b) => {
  //   if (a.diameter === b.diameter) {
  //     return a.base - b.base;
  //   } else if (a.base === b.base) {
  //     return a.add - b.add;
  //   }
  //   return a.diameter - b.diameter;
  // });
}

export function toFormData(obj: any) {
  let formData = new FormData();
  for (let property in obj) {
    let item = obj[property];
    if (item instanceof Array) {
      for (let key in item) {
        if (item[key] != undefined && item[key] != null) formData.append(property, item[key]);
      }
    } else {
      if (item != undefined && item != null) formData.append(property, item);
    }
  }
  return formData;
}
