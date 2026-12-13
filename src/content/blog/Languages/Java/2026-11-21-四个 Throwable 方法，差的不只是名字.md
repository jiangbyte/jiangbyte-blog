---
title: 四个 Throwable 方法，差的不只是名字
date: 2026-11-21 19:43:02
description: 四个 Throwable 方法看起来都在“输出异常”，实际拿到的信息完全不同。用一个可运行例子看清 getMessage、toString、getLocalizedMessage 和 printStackTrace 的边界。
tags:
  - "异常处理"
  - "堆栈"
  - "日志"
  - "Throwable"
categories:
  - - "编程语言"
    - "Java"

---
Java 里，`Exception`、`RuntimeException`、`Error` 最终都继承自 `java.lang.Throwable`。

所以异常对象不只记录“发生了什么”，还能给出消息、简要描述、本地化文本和完整堆栈。

真正容易混的是下面四个方法：

| 方法 | 返回值 | 主要用途 |
| --- | --- | --- |
| `String getMessage()` | 创建异常时传入的详细信息 | 查看异常本身的技术信息 |
| `String toString()` | 异常类型与简要描述 | 生成适合打印的一行文本 |
| `String getLocalizedMessage()` | 异常对象的本地化信息 | 给用户展示本地化提示 |
| `void printStackTrace()` | 无返回值 | 打印异常位置、调用链和原因 |

它们都能“输出异常信息”，但信息层次差得很远。只看方法名，排查时很容易拿错。

## 一、先跑一个能复现差异的例子

保存为 `ThrowableDemo.java`：

```java
public class ThrowableDemo {
    static class OrderNotFoundException extends Exception {
        private final String orderId;

        OrderNotFoundException(String orderId, Throwable cause) {
            super("Order " + orderId + " was not found", cause);
            this.orderId = orderId;
        }

        @Override
        public String getLocalizedMessage() {
            return "订单 " + orderId + " 不存在";
        }
    }

    public static void main(String[] args) {
        try {
            findOrder("ORD-1001");
        } catch (OrderNotFoundException e) {
            System.out.println("getMessage(): " + e.getMessage());
            System.out.println("toString(): " + e.toString());
            System.out.println("getLocalizedMessage(): " + e.getLocalizedMessage());

            System.err.println("printStackTrace():");
            e.printStackTrace();
        }
    }

    static void findOrder(String orderId) throws OrderNotFoundException {
        try {
            Integer.parseInt("not-a-number");
        } catch (NumberFormatException cause) {
            throw new OrderNotFoundException(orderId, cause);
        }
    }
}
```

这个例子同时准备了三种信息，方便直接对比：

- 调用 `super("Order ... was not found", cause)`，设置英文异常消息和底层原因；
- 重写 `getLocalizedMessage()`，返回中文提示；
- 用 `printStackTrace()` 显示异常发生的完整调用链。

编译并运行：

```bash
javac -encoding UTF-8 ThrowableDemo.java
java -Dfile.encoding=UTF-8 ThrowableDemo
```

本文实测环境为 JDK 21.0.12.1。

## 二、看实际输出，差异立刻出来

先看写入标准输出的前三个方法：

```text
getMessage(): Order ORD-1001 was not found
toString(): ThrowableDemo$OrderNotFoundException: 订单 ORD-1001 不存在
getLocalizedMessage(): 订单 ORD-1001 不存在
```

再看写入标准错误流的堆栈：

```text
printStackTrace():
ThrowableDemo$OrderNotFoundException: 订单 ORD-1001 不存在
	at ThrowableDemo.findOrder(ThrowableDemo.java:33)
	at ThrowableDemo.main(ThrowableDemo.java:18)
Caused by: java.lang.NumberFormatException: For input string: "not-a-number"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at java.base/java.lang.Integer.parseInt(Integer.java:778)
	at ThrowableDemo.findOrder(ThrowableDemo.java:31)
	... 1 more
```

最值得注意的是第二行：

```text
toString(): ThrowableDemo$OrderNotFoundException: 订单 ORD-1001 不存在
```

创建异常时传入的是英文消息，为什么 `toString()` 输出了中文？

因为 `Throwable.toString()` 不是直接拼 `getMessage()`，而是先调用可被子类覆盖的 `getLocalizedMessage()`。

默认情况下两者结果相同。子类一旦重写 `getLocalizedMessage()`，`toString()` 的文本也会跟着变。

## 三、四个方法，四种信息边界

### `getMessage()`：只拿原始消息

```java
String message = exception.getMessage();
```

`getMessage()` 返回创建异常时传给构造方法的消息。

例子中执行的是：

```java
super("Order " + orderId + " was not found", cause);
```

因此结果是：

```text
Order ORD-1001 was not found
```

它适合表达“为什么失败”：

- 哪个订单不存在；
- 哪个文件无法打开；
- 哪个参数没有通过校验；
- 哪条数据库语句执行失败。

使用时要记住三个限制：

1. **消息可以是 `null`。** 例如 `new RuntimeException()` 没有设置消息，调用 `getMessage()` 会得到 `null`。
2. **它不是堆栈。** 只看消息不知道异常从哪一行抛出，也不知道调用链。
3. **它不负责国际化。** 消息是什么，`getMessage()` 就返回什么。

所以不要默认 `e.getMessage()` 一定有内容。只打一行容错日志时，可以这样兜底：

```java
String detail = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
```

### `toString()`：生成一行摘要

```java
String text = exception.toString();
```

`Throwable.toString()` 的默认形式可以概括为：

```text
异常类全名: 本地化消息
```

如果本地化消息为 `null`，则只返回异常类全名。

本例子类重写了 `getLocalizedMessage()`，所以结果是：

```text
ThrowableDemo$OrderNotFoundException: 订单 ORD-1001 不存在
```

如果没有重写 `getLocalizedMessage()`，输出会是：

```text
ThrowableDemo$OrderNotFoundException: Order ORD-1001 was not found
```

`toString()` 适合拼普通日志，但它不包含完整堆栈和 `Caused by`。复杂问题只看这一行，定位不了。

### `getLocalizedMessage()`：把技术消息和用户提示分开

```java
String localizedMessage = exception.getLocalizedMessage();
```

这个方法为子类提供了一个本地化入口。`Throwable` 的默认实现非常直接：

```java
public String getLocalizedMessage() {
    return getMessage();
}
```

也就是说：

- 子类没有重写：结果与 `getMessage()` 完全相同；
- 子类重写了：可以返回适合当前语言、地区或产品文案的提示。

例子中重写后得到：

```text
订单 ORD-1001 不存在
```

它只负责文本，不翻译类名，也不改变堆栈。适合把内部技术原因和外部用户提示分开：

```java
OrderNotFoundException e =
        new OrderNotFoundException("ORD-1001", cause);

logger.error("查询订单失败", e);       // 保留异常类型、消息和堆栈
String userMessage = e.getLocalizedMessage(); // 展示：订单 ORD-1001 不存在
```

注意，它默认不会自动识别语言，也不会自己读资源文件。真正国际化仍要结合 `ResourceBundle`、`Locale` 或项目文案系统。

另外，由于 `toString()` 会调用这个方法，重写时要谨慎：它影响的不只是“本地化消息”，还可能影响日志中的一行异常摘要和堆栈首行。

### `printStackTrace()`：把现场完整打出来

```java
exception.printStackTrace();
```

无参 `printStackTrace()` 默认写入 `System.err`，不是 `System.out`。

终端通常把两个流都显示出来，看起来像都在控制台；一旦重定向，它们可能被分到不同文件。

如果需要指定输出位置，还可以使用重载方法：

```java
e.printStackTrace(System.out);
e.printStackTrace(new PrintWriter(fileWriter));
```

它通常依次输出：

1. 异常摘要，也就是 `toString()` 的结果；
2. 从异常抛出点开始的 `at ...` 调用栈；
3. 如果有原因异常，输出 `Caused by: ...`；
4. 原因异常自己的调用栈；
5. `... N more`，表示被省略的公共调用帧；
6. 如果存在被抑制异常，还会输出 `Suppressed: ...`。

以本例来说：

```text
ThrowableDemo$OrderNotFoundException: 订单 ORD-1001 不存在
```

这是外层异常，说明订单查询失败。

```text
Caused by: java.lang.NumberFormatException: For input string: "not-a-number"
```

这是根本原因：字符串 `"not-a-number"` 无法转换成整数。

```text
	at ThrowableDemo.findOrder(ThrowableDemo.java:31)
```

这一行定位到真正触发 `NumberFormatException` 的代码。再看：

```text
	at ThrowableDemo.findOrder(ThrowableDemo.java:33)
	at ThrowableDemo.main(ThrowableDemo.java:18)
```

可以还原外层异常的传递路径：`findOrder()` 将底层异常包装后抛出，最终被 `main()` 捕获。

所以排查异常时，堆栈比单独一句消息有用得多。它回答的不只是“发生了什么”，还包括“在哪发生、经过谁、为什么变成当前这个异常”。

## 四、按信息量选，不要按习惯选

| 场景 | 推荐方式 | 原因 |
| --- | --- | --- |
| 读取内部错误信息 | `getMessage()` | 直接获取构造异常时设置的详细消息 |
| 生成一行简短描述 | `toString()` | 包含异常类型，信息比单独消息更完整 |
| 给用户展示本地化提示 | `getLocalizedMessage()` | 子类可以按语言或业务规则生成文案 |
| 本地快速排查 | `printStackTrace()` | 一次看到调用链、根因和被抑制异常 |
| 生产环境记录异常 | 日志框架，例如 `logger.error("...", e)` | 可以保留堆栈，并带时间、线程、上下文和结构化信息 |

可以压缩成一句话：

> **消息告诉你在说什么，`toString()` 给出一行摘要，本地化消息面向展示，堆栈告诉你是从哪里以及怎样失败的。**

## 五、三个生产环境常见误区

### 只记录 `e.getMessage()`，信息一定不够

下面这种写法会丢掉异常类型、调用栈和原因异常：

```java
logger.error(e.getMessage());
```

消息还可能为 `null`，排查时几乎得不到有效线索。更推荐把异常对象本身交给日志框架：

```java
logger.error("查询订单失败，orderId={}", orderId, e);
```

### 生产环境直接 `printStackTrace()`，很难统一排查

`printStackTrace()` 很适合学习和本地调试，但生产环境直接输出到标准错误流，通常缺少时间、线程、链路 ID、业务字段，也不方便统一收集和检索。

异常被捕获后，还要明确处理策略：向上抛出、转换后抛出，或者记录并采取降级措施。只打印一行堆栈然后继续执行，容易让程序带着错误状态运行。

### 重写 `getLocalizedMessage()` 不只影响用户提示

它还会影响 `toString()`，进而影响 `printStackTrace()` 的首行内容和普通日志中的异常摘要。如果本地化逻辑依赖 `Locale`、资源文件或请求上下文，需要确保在日志记录阶段仍能安全取得这些信息。

## 六、最后压成一行

`Throwable` 的四个常用方法可以这样理解：

```text
getMessage()           → 详细信息
toString()             → 异常类型 + 简要描述
getLocalizedMessage()  → 本地化描述，默认等于 getMessage()
printStackTrace()      → 摘要 + 完整调用链 + 原因异常
```

真正排查问题，尤其是异常被包装之后，关键不是只问“异常消息是什么”，而是沿着 `Caused by` 和堆栈找到最早失败的调用点，再根据业务需要决定记录、转换还是向上传播。
