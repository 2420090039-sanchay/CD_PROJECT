class Node:
    pass


class ProgramNode(Node):
    def __init__(self):
        self.statements = []

    def add_statement(self, stmt):
        self.statements.append(stmt)


class InputNode(Node):
    def __init__(self, variable):
        self.variable = variable


class PrintNode(Node):
    def __init__(self, value):
        self.value = value


class ArithmeticNode(Node):
    def __init__(self, operation, left, right):
        self.operation = operation
        self.left = left
        self.right = right


class IfNode(Node):
    def __init__(self, left, operator, right, true_action):
        self.left = left
        self.operator = operator
        self.right = right
        self.true_action = true_action


class IfElseNode(Node):
    def __init__(self, left, operator, right, true_action, false_action):
        self.left = left
        self.operator = operator
        self.right = right
        self.true_action = true_action
        self.false_action = false_action


class LoopNode(Node):
    def __init__(self, count, action):
        self.count = count
        self.action = action