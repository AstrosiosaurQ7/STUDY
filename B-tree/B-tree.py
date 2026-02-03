"""
B-Tree 实现模板
阶数(order) t: 每个节点最多有 2t-1 个键，最少有 t-1 个键（根节点除外）
"""

class BTreeNode:
    def __init__(self, leaf=True):
        """
        初始化B-tree节点
        leaf: 是否为叶子节点
        keys: 存储键的列表
        children: 存储子节点的列表
        """
        self.leaf = leaf
        self.keys = []
        self.children = []
    
    def is_full(self, t):
        """
        TODO: 判断节点是否已满
        提示：节点满的条件是键的数量达到 2t-1
        """
        pass
    
    def split_child(self, i, t):
        """
        TODO: 分裂第i个子节点
        参数：
            i: 要分裂的子节点索引
            t: B-tree的阶数
        
        步骤提示：
        1. 获取要分裂的子节点（self.children[i]）
        2. 创建新节点存储分裂后的右半部分
        3. 找到中间键（索引为t-1）
        4. 将中间键提升到父节点
        5. 分配键和子节点到两个节点
        """
        pass
    
    def insert_non_full(self, key, t):
        """
        TODO: 在非满节点中插入键
        参数：
            key: 要插入的键
            t: B-tree的阶数
        
        步骤提示：
        1. 从后向前找到插入位置
        2. 如果是叶子节点，直接插入
        3. 如果不是叶子节点：
           - 找到应该插入的子节点
           - 如果子节点满了，先分裂
           - 递归插入到子节点
        """
        pass
    
    def search(self, key):
        """
        TODO: 在节点中搜索键
        返回：(节点, 索引) 如果找到；否则返回 None
        
        步骤提示：
        1. 在当前节点的keys中查找
        2. 如果找到，返回结果
        3. 如果是叶子节点且未找到，返回None
        4. 否则递归搜索相应的子节点
        """
        pass
    
    def find_key_index(self, key):
        """
        TODO: 找到第一个大于等于key的索引
        提示：可以用简单的线性搜索，也可以用二分查找优化
        """
        pass
    
    def merge(self, idx, t):
        """
        TODO: 合并第idx个子节点和第idx+1个子节点
        这是删除操作的辅助函数
        """
        pass
    
    def borrow_from_prev(self, idx):
        """
        TODO: 从前一个兄弟节点借一个键
        这是删除操作的辅助函数
        """
        pass
    
    def borrow_from_next(self, idx):
        """
        TODO: 从后一个兄弟节点借一个键
        这是删除操作的辅助函数
        """
        pass
    
    def fill(self, idx, t):
        """
        TODO: 确保第idx个子节点至少有t个键
        这是删除操作的辅助函数，需要调用上面的merge/borrow函数
        """
        pass
    
    def get_predecessor(self, idx):
        """
        TODO: 获取第idx个键的前驱（左子树的最大值）
        """
        pass
    
    def get_successor(self, idx):
        """
        TODO: 获取第idx个键的后继（右子树的最小值）
        """
        pass
    
    def remove_from_leaf(self, idx):
        """
        TODO: 从叶子节点删除第idx个键
        """
        pass
    
    def remove_from_non_leaf(self, idx, t):
        """
        TODO: 从非叶子节点删除第idx个键
        """
        pass
    
    def remove(self, key, t):
        """
        TODO: 从节点中删除键
        这是最复杂的操作，需要处理多种情况
        """
        pass


class BTree:
    def __init__(self, t=3):
        """
        初始化B-tree
        t: 最小度数（阶数），决定节点的大小
        """
        self.root = BTreeNode(leaf=True)
        self.t = t
    
    def search(self, key):
        """
        TODO: 在B-tree中搜索键
        提示：直接调用根节点的search方法
        """
        pass
    
    def insert(self, key):
        """
        TODO: 插入键到B-tree
        
        步骤提示：
        1. 检查根节点是否满了
        2. 如果满了：
           - 创建新根节点
           - 将旧根作为新根的子节点
           - 分裂旧根
        3. 调用insert_non_full插入键
        """
        pass
    
    def delete(self, key):
        """
        TODO: 从B-tree中删除键
        提示：调用根节点的remove方法，并处理根节点为空的情况
        """
        pass
    
    def traverse(self):
        """
        TODO: 遍历B-tree（中序遍历）
        返回所有键的有序列表
        """
        pass
    
    def _traverse_helper(self, node, result):
        """
        TODO: 遍历的辅助函数（递归）
        提示：中序遍历 - 左子树、当前键、右子树
        """
        pass
    
    def print_tree(self, node=None, level=0):
        """
        辅助函数：打印树的结构（已实现，用于调试）
        """
        if node is None:
            node = self.root
        
        print("  " * level + f"Level {level}: {node.keys}")
        if not node.leaf:
            for child in node.children:
                self.print_tree(child, level + 1)


# 测试代码
if __name__ == "__main__":
    # 创建一个阶数为3的B-tree
    btree = BTree(t=3)
    
    # 测试插入
    print("插入测试：")
    test_keys = [10, 20, 5, 6, 12, 30, 7, 17]
    for key in test_keys:
        btree.insert(key)
        print(f"插入 {key}")
    
    print("\n树的结构：")
    btree.print_tree()
    
    # 测试搜索
    print("\n搜索测试：")
    search_keys = [6, 15, 30]
    for key in search_keys:
        result = btree.search(key)
        if result:
            print(f"找到 {key}")
        else:
            print(f"未找到 {key}")
    
    # 测试遍历
    print("\n遍历结果（应该是有序的）：")
    print(btree.traverse())
    
    # 测试删除
    print("\n删除测试：")
    delete_keys = [6, 12, 20]
    for key in delete_keys:
        btree.delete(key)
        print(f"删除 {key} 后的树：")
        btree.print_tree()
        print(f"遍历结果: {btree.traverse()}\n")